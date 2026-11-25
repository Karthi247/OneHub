import React from 'react';
import { Search, X } from 'lucide-react';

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
  categories = [],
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
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '14px',
        padding: '10px 12px',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
      }}
    >
      {/* Search Input */}
      <div style={{ flex: '1 1 200px', position: 'relative' }}>
        <Search
          size={13}
          color="var(--text-muted)"
          style={{
            position: 'absolute',
            left: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          className="form-input"
          placeholder="Filter activities by keyword..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{
            paddingLeft: '30px',
            height: '30px',
            fontSize: '12px',
          }}
        />
      </div>

      {/* Category Dropdown */}
      <div style={{ minWidth: '140px' }}>
        <select
          className="form-select"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          style={{ height: '30px', fontSize: '12px', padding: '0 8px' }}
        >
          {defaultCategories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Status Filter */}
      <div style={{ minWidth: '120px' }}>
        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          style={{ height: '30px', fontSize: '12px', padding: '0 8px' }}
        >
          <option value="all">All Status</option>
          <option value="unread">Unread Only</option>
          <option value="important">Important Only</option>
          <option value="read">Read Only</option>
        </select>
      </div>

      {/* Sort Direction */}
      <div style={{ minWidth: '130px' }}>
        <select
          className="form-select"
          value={sortOrder}
          onChange={(e) => onSortOrderChange(e.target.value)}
          style={{ height: '30px', fontSize: '12px', padding: '0 8px' }}
        >
          <option value="occurredAt,desc">Newest First</option>
          <option value="occurredAt,asc">Oldest First</option>
          <option value="title,asc">Title (A-Z)</option>
        </select>
      </div>

      {/* Reset Filters button */}
      {hasActiveFilters && (
        <button
          onClick={onResetFilters}
          className="btn btn-ghost btn-sm"
          style={{
            height: '30px',
            color: 'var(--danger)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11.5px',
          }}
          title="Reset all filters"
        >
          <X size={12} />
          <span>Reset</span>
        </button>
      )}
    </div>
  );
};

export default ActivityFilterBar;
