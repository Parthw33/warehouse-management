import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RoleBadge } from '@/app/admin/components/RoleBadge';

describe('RoleBadge', () => {
  it('renders role text', () => {
    render(<RoleBadge role="admin" />);
    expect(screen.getByText('admin')).toBeInTheDocument();
  });

  it('applies distinct classes per role', () => {
    const { rerender, container } = render(<RoleBadge role="superAdmin" />);
    expect(container.querySelector('span')?.className).toContain('red');

    rerender(<RoleBadge role="viewer" />);
    expect(container.querySelector('span')?.className).toContain('yellow');
  });
});
