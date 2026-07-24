import { Pin, Images, CalendarDays, ArrowUpDown } from 'lucide-react';
import FilterDropdown from './FilterDropdown';
import './GalleryFilters.css';

const MODE_OPTIONS = [
  { value: 'all', label: 'All Modes' },
  { value: 'single', label: 'Single' },
  { value: 'strip', label: 'Strip' },
];

const DATE_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
];

/**
 * GalleryFilters
 * Row of filter/sort controls for the gallery: pinned-only toggle,
 * capture mode, date range, and sort order — themed dropdown chips
 * instead of plain native <select> elements.
 */
function GalleryFilters({
  filterPinned, onTogglePinnedFilter,
  filterMode, onChangeMode,
  filterDateRange, onChangeDateRange,
  sortOrder, onChangeSort,
}) {
  return (
    <div className="gallery-filters">
      <button
        className={filterPinned ? 'chip active' : 'chip'}
        onClick={() => onTogglePinnedFilter(!filterPinned)}
      >
        <Pin size={13} strokeWidth={2} />
        Pinned
      </button>

      <FilterDropdown
        icon={Images}
        value={filterMode}
        options={MODE_OPTIONS}
        onChange={onChangeMode}
        isActive={filterMode !== 'all'}
      />

      <FilterDropdown
        icon={CalendarDays}
        value={filterDateRange}
        options={DATE_OPTIONS}
        onChange={onChangeDateRange}
        isActive={filterDateRange !== 'all'}
      />

      <FilterDropdown
        icon={ArrowUpDown}
        value={sortOrder}
        options={SORT_OPTIONS}
        onChange={onChangeSort}
        isActive={sortOrder !== 'newest'}
      />
    </div>
  );
}

export default GalleryFilters;
