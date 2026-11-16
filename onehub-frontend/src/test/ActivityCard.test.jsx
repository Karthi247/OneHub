import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ActivityCard from '../components/activity/ActivityCard';

describe('ActivityCard Component', () => {
  const mockActivity = {
    id: 101,
    title: 'Merged Pull Request #99',
    description: 'Updated OAuth scopes and token encryption.',
    category: 'developer',
    sourceName: 'GitHub',
    sourceType: 'GIT',
    read: false,
    important: false,
    occurredAt: new Date().toISOString(),
  };

  it('renders activity details accurately', () => {
    render(<ActivityCard activity={mockActivity} />);

    expect(screen.getByText('Merged Pull Request #99')).toBeInTheDocument();
    expect(screen.getByText('GitHub')).toBeInTheDocument();
    expect(screen.getByText('developer')).toBeInTheDocument();
  });

  it('triggers onToggleImportant when star button is clicked', () => {
    const handleImportant = vi.fn();
    render(<ActivityCard activity={mockActivity} onToggleImportant={handleImportant} />);

    const starBtn = screen.getByTitle(/mark as important/i);
    fireEvent.click(starBtn);

    expect(handleImportant).toHaveBeenCalledWith(101, true);
  });
});
