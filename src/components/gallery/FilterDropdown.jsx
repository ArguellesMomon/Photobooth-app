import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './FilterDropdown.css';

/**
 * FilterDropdown
 * A themed chip that opens a small menu of options — replaces a plain
 * native <select>, which renders with generic browser chrome that
 * clashes with the app's look. Closes on selection or on an outside
 * click.
 */
function FilterDropdown({ icon: Icon, value, options, onChange, isActive }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const activeLabel = options.find((opt) => opt.value === value)?.label;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [isOpen]);

  return (
    <div className="filter-dropdown" ref={rootRef}>
      <button
        className={`chip ${isActive ? 'active' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        {Icon && <Icon size={13} strokeWidth={2} />}
        {activeLabel}
        <ChevronDown size={12} strokeWidth={2.5} className={`filter-dropdown-caret ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="filter-dropdown-menu" role="menu">
          {options.map((opt) => (
            <button
              key={opt.value}
              role="menuitemradio"
              aria-checked={opt.value === value}
              className={opt.value === value ? 'active' : ''}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;
