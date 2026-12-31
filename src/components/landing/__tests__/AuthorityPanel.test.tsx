import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthorityPanel } from '@/components/landing/AuthorityPanel';

describe('AuthorityPanel', () => {
  it('introduces the calorie target calculation', () => {
    render(<AuthorityPanel />);
    expect(
      screen.getByRole('heading', { name: /how we estimate your calorie target/i }),
    ).toBeInTheDocument();
  });

  it('cites the original Mifflin-St Jeor paper and explains the estimate', () => {
    render(<AuthorityPanel />);
    expect(screen.getByRole('link', {name: /mifflin-st jeor/i})).toHaveAttribute('href', 'https://pubmed.ncbi.nlm.nih.gov/2305711/');
    expect(screen.getByText(/starting point for adults/i)).toBeInTheDocument();
  });

  it('links to the methodology anchor', () => {
    render(<AuthorityPanel />);
    const link = screen
      .getAllByRole('link')
      .find((a) => a.getAttribute('href') === '/tdee-calculator#methodology');
    expect(link).toBeDefined();
    expect(link!.textContent?.toLowerCase()).toContain('methodology');
  });

  it('does NOT contain fake RD credentials (guardrail)', () => {
    const { container } = render(<AuthorityPanel />);
    const text = container.textContent?.toLowerCase() ?? '';
    expect(text).not.toContain('reviewed by');
    expect(text).not.toContain('registered dietitian');
    expect(text).not.toMatch(/\brd\b/);
  });
});
