import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  subLabel?: string;
  icon?: React.ReactNode;
  badge?: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  align?: 'left' | 'right';
  disabled?: boolean;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  icon,
  className = '',
  buttonClassName = '',
  menuClassName = '',
  align = 'right',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      {/* Liquid Glass Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`px-4 py-2 bg-gradient-to-br from-white/78 via-sky-50/45 to-violet-50/48 backdrop-blur-2xl backdrop-saturate-200 border border-white/90 rounded-2xl text-xs font-semibold text-[#1E1B4B] shadow-[0_8px_22px_rgba(99,102,241,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.98)] hover:border-sky-300/80 hover:from-white/90 focus:outline-none focus:ring-2 focus:ring-indigo-400/35 transition-all flex items-center justify-between gap-3 min-w-[190px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${buttonClassName}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center space-x-2 truncate">
          {selectedOption?.icon || icon}
          <div className="text-left truncate">
            <span className="truncate block font-bold text-[#1E1B4B]">
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            {selectedOption?.subLabel && (
              <span className="text-[10px] text-slate-500 font-medium block truncate -mt-0.5">
                {selectedOption.subLabel}
              </span>
            )}
          </div>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-indigo-600 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-sky-600' : ''
          }`}
        />
      </button>

      {/* Floating Liquid Glass Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute ${
            align === 'left' ? 'left-0' : 'right-0'
          } mt-2 z-50 min-w-[240px] max-h-[340px] overflow-y-auto bg-gradient-to-br from-white/86 via-sky-50/65 to-violet-50/68 backdrop-blur-3xl backdrop-saturate-200 border border-white/95 rounded-2xl shadow-[0_20px_50px_rgba(99,102,241,0.16),0_0_30px_rgba(56,189,248,0.18),inset_0_1.5px_1.5px_rgba(255,255,255,1)] p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150 ${menuClassName}`}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <div
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(option.value)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-rose-500 text-white shadow-[0_6px_18px_rgba(99,102,241,0.28)] border border-white/40'
                    : 'text-[#1E1B4B] hover:bg-white/75 hover:text-indigo-700'
                }`}
              >
                <div className="flex items-center space-x-2.5 truncate">
                  {option.icon && (
                    <span
                      className={`shrink-0 ${
                        isSelected ? 'text-white' : 'text-indigo-600'
                      }`}
                    >
                      {option.icon}
                    </span>
                  )}
                  <div className="truncate text-left">
                    <div className="truncate font-bold">{option.label}</div>
                    {option.subLabel && (
                      <div
                        className={`text-[10px] truncate ${
                          isSelected ? 'text-white/85' : 'text-slate-500'
                        }`}
                      >
                        {option.subLabel}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0 ml-2">
                  {option.badge && (
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-white/25 text-white'
                          : 'bg-sky-100/80 text-sky-700'
                      }`}
                    >
                      {option.badge}
                    </span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

