import { FILTERS } from '../../utils/filterDefinitions';
import './FilterPicker.css';

/**
 * FilterPicker
 * Horizontal row of filter swatches. Selecting one updates the live
 * preview instantly (filter is applied via CSS in the parent).
 */
function FilterPicker({ activeFilterId, onSelectFilter }) {
  return (
    <div className="filter-picker" role="tablist" aria-label="Filters">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          role="tab"
          aria-selected={activeFilterId === filter.id}
          className={`filter-option ${activeFilterId === filter.id ? 'active' : ''}`}
          onClick={() => onSelectFilter(filter.id)}
        >
          <span className="filter-swatch" style={{ filter: filter.css }} />
          <span className="filter-label">{filter.label}</span>
        </button>
      ))}
    </div>
  );
}

export default FilterPicker;
