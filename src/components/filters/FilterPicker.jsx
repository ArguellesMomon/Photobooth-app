import { FILTERS } from '../../utils/filterDefinitions';
import './FilterPicker.css';

/**
 * FilterPicker
 * Horizontal row of filter swatches, each showing the person's own
 * captured photo with that filter applied — not a generic placeholder
 * — so they can actually see what a filter will look like before
 * tapping it. Selecting one updates the real live preview in the
 * canvas above (this swatch preview is a lightweight CSS approximation
 * of the same effect, just for browsing).
 */
function FilterPicker({ activeFilterId, onSelectFilter, photoThumbnail }) {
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
          {photoThumbnail ? (
            <img
              className="filter-swatch"
              src={photoThumbnail}
              alt=""
              style={{ filter: filter.css }}
            />
          ) : (
            <span className="filter-swatch" style={{ filter: filter.css }} />
          )}
          <span className="filter-label">{filter.label}</span>
        </button>
      ))}
    </div>
  );
}

export default FilterPicker;