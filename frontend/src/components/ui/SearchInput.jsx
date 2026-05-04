import React from 'react';
import { Search, X } from 'lucide-react';

const SearchInput = ({ 
  value, 
  onChange, 
  placeholder = "Search...", 
  className = "",
  onClear,
  ...props 
}) => {
  return (
    <div className={`pm-search-wrapper ${className}`}>
      <Search className="pm-search-icon" size={18} />
      <input
        type="text"
        className="pm-search-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...props}
      />
      {value && onClear && (
        <button 
          type="button" 
          className="pm-search-clear" 
          onClick={onClear}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
