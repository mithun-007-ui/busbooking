import { useEffect, useRef, useState } from 'react';
import { normalizeCityName, parseStopLabel } from '../../data/stopsData';

function LocationDropdown({
  id,
  label,
  placeholder,
  iconName,
  iconColorClass = 'text-[#E65313]',
  value,
  options,
  disabledCity = '',
  emptyMessage = 'No matching locations found',
  onSelect,
  onClear,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(function () {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return function () {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(
    function () {
      if (isOpen && searchInputRef.current) {
        searchInputRef.current.focus();
      }
      if (!isOpen) {
        setSearchQuery('');
      }
    },
    [isOpen]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const normalizedDisabled = normalizeCityName(disabledCity);

  const filteredStops = options.filter(function (option) {
    const cityKey = normalizeCityName(option);
    if (normalizedDisabled && cityKey === normalizedDisabled) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const labelText = option.toLowerCase();
    // Allow searching "cochin" for Kochi and "bengaluru" for Bangalore
    if (normalizedQuery.includes('cochin') && cityKey === 'kochi') {
      return true;
    }
    if (normalizedQuery.includes('bengaluru') && cityKey === 'bangalore') {
      return true;
    }
    return labelText.includes(normalizedQuery);
  });

  // Group filtered stops by city for a clean hierarchical layout
  const groupedCities = [];
  filteredStops.forEach(function (option) {
    const parsed = parseStopLabel(option);
    const existingGroup = groupedCities.find(function (group) {
      return group.city === parsed.city;
    });
    if (existingGroup) {
      existingGroup.stops.push(parsed);
    } else {
      groupedCities.push({ city: parsed.city, stops: [parsed] });
    }
  });

  function handleOptionClick(optionLabel) {
    onSelect(optionLabel);
    setIsOpen(false);
    setSearchQuery('');
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <label
        htmlFor={id}
        className="block font-label text-label-sm text-[#68717E] mb-1.5"
      >
        {label}
      </label>

      <div className="relative flex items-center">
        <span
          className={`material-symbols-outlined ${iconColorClass} absolute left-3.5 pointer-events-none z-10 text-[20px]`}
          aria-hidden="true"
        >
          {iconName}
        </span>

        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={function () {
            setIsOpen(function (prev) {
              return !prev;
            });
          }}
          className={`w-full text-left pl-10 pr-14 py-2.5 min-h-[46px] rounded-[10px] bg-white border font-body text-[14px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E65313] ${
            isOpen
              ? 'border-[#E65313]'
              : 'border-[#E5E2DE] hover:border-[#C9C2BA]'
          }`}
        >
          <span
            className={
              value
                ? 'block truncate text-[#222222] font-medium'
                : 'block truncate text-[#68717E]'
            }
          >
            {value || placeholder}
          </span>
        </button>

        {value && onClear && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={function (event) {
              event.stopPropagation();
              onClear();
            }}
            className="absolute right-8 p-1 rounded-[6px] text-[#68717E] hover:text-[#D94A0D] hover:bg-[#FFF3F0] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        )}

        <span
          className={`material-symbols-outlined text-[#68717E] absolute right-2.5 pointer-events-none text-[18px] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#E65313]' : ''
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </div>

      {/* Compact Animated Dropdown Panel */}
      <div
        className={`absolute left-0 right-0 top-full mt-1.5 w-full max-w-full bg-white border border-[#E5E2DE] rounded-[12px] shadow-[0_12px_28px_rgba(34,34,34,0.12)] z-40 flex flex-col overflow-hidden origin-top transition-all duration-150 ${
          isOpen
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 -translate-y-1 scale-[0.98] pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        {/* Fixed Search Header */}
        <div className="p-2 border-b border-[#E5E2DE] bg-white shrink-0">
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[#68717E] text-[16px] absolute left-2.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={function (event) {
                setSearchQuery(event.target.value);
              }}
              placeholder="Search city or boarding point..."
              className="dropdown-search-input w-full h-9 pl-8 pr-3 rounded-[8px] bg-[#FAFAF8] border border-[#E5E2DE] font-body text-[13px] text-[#222222] placeholder:text-[#68717E] transition-colors duration-150"
            />
          </div>
        </div>

        {/* Scrollable Hierarchical City & Boarding Point List */}
        <div
          role="listbox"
          aria-label={label}
          className="dropdown-scroll max-h-[280px] overflow-y-auto overscroll-contain py-1"
        >
          {groupedCities.length === 0 ? (
            <div className="px-4 py-6 text-center text-[13px] text-[#68717E]">
              {emptyMessage}
            </div>
          ) : (
            groupedCities.map(function (group, groupIndex) {
              return (
                <div
                  key={group.city}
                  className={
                    groupIndex > 0 ? 'border-t border-[#E5E2DE]/80 mt-1 pt-1' : ''
                  }
                >
                  <div className="px-3.5 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#68717E]">
                    {group.city}
                  </div>
                  <ul>
                    {group.stops.map(function (item) {
                      const isSelected = value === item.label;
                      return (
                        <li key={item.label}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={function () {
                              handleOptionClick(item.label);
                            }}
                            className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 text-[13.5px] transition-colors duration-150 ${
                              isSelected
                                ? 'bg-[#FFF3F0] text-[#E65313] font-semibold'
                                : 'text-[#222222] font-normal hover:bg-[#FFF3F0]'
                            }`}
                          >
                            <span className="truncate">
                              {item.stop || item.city}
                            </span>
                            {isSelected && (
                              <span
                                className="material-symbols-outlined text-[#E65313] text-[16px] shrink-0"
                                aria-hidden="true"
                              >
                                check
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default LocationDropdown;
