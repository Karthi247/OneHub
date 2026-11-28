import React from 'react';
import { Search, X, ChevronDown } from 'lucide-react';

export const ActivityFilterBar = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  statusFilter,
  onStatusFilterChange,
  sortOrder,
  onSortOrderChange,
  onResetFilters,
}) => {
  const defaultCategories = [
    { value: '', label: 'All Categories' },
    { value: 'communication', label: 'Communication' },
    { value: 'calendar', label: 'Calendar' },
    { value: 'developer', label: 'Developer' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'web', label: 'Web' },
    { value: 'social', label: 'Social' },
    { value: 'files', label: 'Files' },
  ];

  const hasActiveFilters = searchQuery || selectedCategory || statusFilter !== 'all' || sortOrder !== 'occurredAt,desc';

  return (
    <div className="act-filter-bar">
      {/* Search */}
      <div className="act-filter-search">
        <Search size={14} className="act-filter-search-icon" />
        <input
          type="text"
          className="act-filter-input"
          placeholder="Search activities by keyword..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* Dropdowns */}
      <div className="act-filter-selects">
        <div className="act-filter-select-wrap">
          <select
            className="act-filter-select"
            value=""
            onChange={(e) => onSearchChange(e.target.value ? e.target.value : searchQuery)}
          >
            <option value="">All Sources</option>
            <option value="GitHub">GitHub</option>
            <option value="Gmail">Gmail</option>
            <option value="Calendar">Calendar</option>
          </select>
          <ChevronDown size={12} className="act-select-chevron" />
        </div>

        <div className="act-filter-select-wrap">
          <select
            className="act-filter-select"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            {defaultCategories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <ChevronDown size={12} className="act-select-chevron" />
        </div>

        <div className="act-filter-select-wrap">
          <select
            className="act-filter-select"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="unread">Unread Only</option>
            <option value="important">Important Only</option>
            <option value="read">Read Only</option>
          </select>
          <ChevronDown size={12} className="act-select-chevron" />
        </div>

        <div className="act-filter-select-wrap">
          <select
            className="act-filter-select"
            value={sortOrder}
            onChange={(e) => onSortOrderChange(e.target.value)}
          >
            <option value="occurredAt,desc">Newest First</option>
            <option value="occurredAt,asc">Oldest First</option>
            <option value="title,asc">Title (A-Z)</option>
          </select>
          <ChevronDown size={12} className="act-select-chevron" />
        </div>
      </div>

      {hasActiveFilters && (
        <button onClick={onResetFilters} className="act-filter-reset" title="Reset all filters">
          <X size={12} />
          <span>Reset</span>
        </button>
      )}
    </div>
  );
};

export default ActivityFilterBar;
