import { useCallback, useEffect, useRef, useState } from 'react';

const DB_NAME = 'photobooth-db';
const DB_VERSION = 1;
const STORE_NAME = 'strips';

/**
 * Opens (or creates) the IndexedDB database. Schema versioning is set up
 * from day one via onupgradeneeded, so future changes (e.g. adding a new
 * field) can be handled later by bumping DB_VERSION without breaking
 * existing saved galleries.
 */
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('pinned', 'pinned', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * useIndexedDB
 * Low-level wrapper around the browser's IndexedDB API, scoped to the
 * "strips" object store. Handles opening the DB once and exposes plain
 * async CRUD methods. Higher-level gallery logic (undo, capping,
 * filters) lives in useGallery, which is built on top of this hook.
 */
export function useIndexedDB() {
  const dbRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [dbError, setDbError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    openDatabase()
      .then((db) => {
        if (!cancelled) {
          dbRef.current = db;
          setIsReady(true);
        }
      })
      .catch((err) => {
        if (!cancelled) setDbError(err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const getAll = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!dbRef.current) return resolve([]);
      const tx = dbRef.current.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }, []);

  const put = useCallback((record) => {
    return new Promise((resolve, reject) => {
      if (!dbRef.current) return reject(new Error('Database not ready'));
      const tx = dbRef.current.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }, []);

  const remove = useCallback((id) => {
    return new Promise((resolve, reject) => {
      if (!dbRef.current) return reject(new Error('Database not ready'));
      const tx = dbRef.current.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve(id);
      tx.onerror = () => reject(tx.error);
    });
  }, []);

  return { isReady, dbError, getAll, put, remove };
}
