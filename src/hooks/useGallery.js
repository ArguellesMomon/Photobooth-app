import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIndexedDB } from './useIndexedDB';

const GALLERY_CAP = 25;
const UNDO_WINDOW_MS = 5000;

/**
 * useGallery
 * Builds all gallery business logic on top of useIndexedDB: loading
 * strips, enforcing the 25-strip cap (oldest UNPINNED strip evicted
 * first), pin/unpin, delete-with-undo, multi-select, and filtering /
 * sorting. Components call these methods and never touch IndexedDB
 * directly — that keeps the "one clear job per file" rule intact.
 */
export function useGallery() {
  const { isReady, dbError, getAll, put, remove } = useIndexedDB();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // id -> timeoutId for strips mid-undo-window. A ref (not state) because
  // nothing renders from it directly — it only needs to be read
  // synchronously inside reload(), which state updates can't guarantee.
  const pendingDeletesRef = useRef({});

  // Filters & sort — UI-only state, not persisted to IndexedDB
  const [filterPinned, setFilterPinned] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'single' | 'strip'
  const [filterDateRange, setFilterDateRange] = useState('all'); // 'all' | 'today' | 'week'
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'

  // Strips still inside their undo window are physically in IndexedDB
  // but shouldn't reappear in the UI — filter them out on every reload,
  // no matter what triggered it (adding a strip, pinning, etc).
  const reload = useCallback(async () => {
    if (!isReady) return;
    setIsLoading(true);
    const all = await getAll();
    const visible = all.filter((item) => !pendingDeletesRef.current[item.id]);
    setItems(visible);
    setIsLoading(false);
  }, [isReady, getAll]);

  useEffect(() => {
    reload();
  }, [reload]);

  /**
   * Adds a new strip, then enforces the 25-strip cap by removing the
   * oldest UNPINNED strip(s) if we're over the limit. Pinned strips
   * are never auto-removed.
   */
  const addStrip = useCallback(async (stripData) => {
    const record = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      pinned: false,
      ...stripData,
    };

    await put(record);
    const all = await getAll();

    const overCapBy = all.length - GALLERY_CAP;
    if (overCapBy > 0) {
      const oldestUnpinnedFirst = all
        .filter((item) => !item.pinned)
        .sort((a, b) => a.createdAt - b.createdAt);
      const toEvict = oldestUnpinnedFirst.slice(0, overCapBy);
      await Promise.all(toEvict.map((item) => remove(item.id)));
    }

    await reload();
    return record.id;
  }, [put, getAll, remove, reload]);

  const togglePin = useCallback(async (id) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    await put({ ...item, pinned: !item.pinned });
    await reload();
  }, [items, put, reload]);

  /**
   * Deletes a strip with an in-memory undo window. The item disappears
   * from view immediately; the actual IndexedDB delete only happens
   * once the undo window closes without being cancelled — so no
   * soft-delete database state is needed.
   */
  const deleteStrip = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    const timeoutId = setTimeout(async () => {
      await remove(id);
      delete pendingDeletesRef.current[id];
    }, UNDO_WINDOW_MS);
    pendingDeletesRef.current[id] = timeoutId;
  }, [remove]);

  const undoDelete = useCallback((id) => {
    const timeoutId = pendingDeletesRef.current[id];
    if (!timeoutId) return;
    clearTimeout(timeoutId);
    delete pendingDeletesRef.current[id];
    reload(); // item was never actually removed from the DB — just bring it back into view
  }, [reload]);

  /**
   * Immediately and permanently removes a strip, with no undo window
   * and no user-facing toast. Used internally when "Edit Again" needs
   * to undo an auto-save that was never meant to stick — a plain
   * deleteStrip() would leave it lingering for 5 seconds and risk a
   * duplicate if the user re-saves before that window closes.
   */
  const discardStrip = useCallback(async (id) => {
    await remove(id);
    await reload();
  }, [remove, reload]);

  // --- Multi-select ---
  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  }, []);

  const clearSelection = useCallback(() => setSelectedIds([]), []);

  const batchDelete = useCallback(() => {
    selectedIds.forEach((id) => deleteStrip(id));
    clearSelection();
  }, [selectedIds, deleteStrip, clearSelection]);

  const batchPin = useCallback(async () => {
    await Promise.all(
      selectedIds.map((id) => {
        const item = items.find((i) => i.id === id);
        return item ? put({ ...item, pinned: true }) : Promise.resolve();
      })
    );
    await reload();
    clearSelection();
  }, [selectedIds, items, put, reload, clearSelection]);

  // --- Filtering + sorting (derived, not stored) ---
  const filteredItems = useMemo(() => {
    let result = [...items];

    if (filterPinned) {
      result = result.filter((item) => item.pinned);
    }
    if (filterMode !== 'all') {
      result = result.filter((item) => item.captureMode === filterMode);
    }
    if (filterDateRange !== 'all') {
      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      const cutoff = filterDateRange === 'today' ? now - dayMs : now - 7 * dayMs;
      result = result.filter((item) => item.createdAt >= cutoff);
    }

    result.sort((a, b) =>
      sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt
    );

    return result;
  }, [items, filterPinned, filterMode, filterDateRange, sortOrder]);

  return {
    items: filteredItems,
    allCount: items.length,
    isLoading,
    dbError,
    addStrip,
    togglePin,
    deleteStrip,
    undoDelete,
    discardStrip,
    selectedIds,
    toggleSelect,
    clearSelection,
    batchDelete,
    batchPin,
    filterPinned, setFilterPinned,
    filterMode, setFilterMode,
    filterDateRange, setFilterDateRange,
    sortOrder, setSortOrder,
  };
}

