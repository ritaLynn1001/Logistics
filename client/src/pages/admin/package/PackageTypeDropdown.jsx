import React, { useState, useRef, useEffect } from "react";

const PackageTypeDropdown = React.memo(({ value, options, onSelect }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => setOpen((prev) => !prev);

  return (
    <div ref={dropdownRef} className="relative w-full">
      <button
        id="type"
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="w-full bg-white px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-left flex justify-between items-center focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all"
      >
        <span
          className={value ? "text-[#334155] font-medium" : "text-[#94A3B8]"}
        >
          {value || "Select package type"}
        </span>
        <span className="text-[#64748B] text-xs transition-transform duration-200">
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full mt-1.5 w-full bg-white border border-[#E2E8F0] rounded-xl shadow-lg z-20 py-1.5 max-h-60 overflow-y-auto"
        >
          {options.map((item) => {
            const isSelected = item === value;
            return (
              <li
                key={item}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelect(item);
                  setOpen(false);
                }}
                className={`px-4 py-2 text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-[#EEF2FF] text-[#6366F1] font-semibold"
                    : "text-[#334155] hover:bg-[#F8FAFC]"
                }`}
              >
                {item}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});

PackageTypeDropdown.displayName = "PackageTypeDropdown";
export default PackageTypeDropdown;
