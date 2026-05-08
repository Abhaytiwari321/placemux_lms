import React from 'react';
import { Search, Calendar, Filter as FilterIcon, X } from 'lucide-react';
import './FilterBar.css';

const FilterBar = ({ 
  searchTerm, 
  setSearchTerm, 
  filterBatch, 
  setFilterBatch, 
  batches = [], 
  filterDate, 
  setFilterDate,
  placeholder = "Search by title...",
  actionButton = null,
  rightElement = null, // New prop for custom elements on the right
  showFilters = true   // Option to hide default batch/date filters
}) => {
  return (
    <div className="filter-bar-container">
      {actionButton && (
        <div className="filter-action-wrap">
          {actionButton}
        </div>
      )}
      
      <div className="filter-search-wrap">
        <Search size={18} className="search-icon" />
        <input 
          type="text" 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
          placeholder={placeholder}
          className="search-input"
        />
        {searchTerm && <X size={16} className="clear-icon" onClick={() => setSearchTerm('')} />}
      </div>

      <div className="filter-options-wrap">
        {showFilters && setFilterBatch && (
          <div className="filter-select-group">
            <select 
              value={filterBatch} 
              onChange={(e) => setFilterBatch(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Batches</option>
              {batches.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        )}

        {showFilters && setFilterDate && (
          <div className="filter-select-group date-input-wrapper">
            <Calendar size={16} className="group-icon" />
            <input 
              type="date" 
              value={filterDate || ''} 
              onChange={(e) => setFilterDate(e.target.value)}
              className="filter-date-input"
            />
            {filterDate && (
              <div className="date-label-overlay">
                {new Date(filterDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            )}
            {filterDate && <X size={14} className="clear-date" onClick={() => setFilterDate('')} />}
          </div>
        )}

        {rightElement && (
          <div className="filter-right-custom">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
