import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PriceTag } from './price-tag';

describe('PriceTag', () => {
  it('says the whole price once to a screen reader', () => {
    const { container } = render(<PriceTag fils={1295} />);
    expect(screen.getByText('AED 12.95')).toHaveClass('sr-only');
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(3);
  });

  it('keeps the zero of a small amount of fils and groups thousands', () => {
    render(
      <>
        <PriceTag fils={5} />
        <PriceTag fils={123405} />
      </>,
    );
    expect(screen.getByText('AED 0.05')).toBeInTheDocument();
    expect(screen.getByText('AED 1,234.05')).toBeInTheDocument();
  });

  it('reads left to right on an Arabic page', () => {
    const { container } = render(
      <div dir="rtl">
        <PriceTag fils={1295} />
      </div>,
    );
    expect(container.querySelector('.price-tag')).toHaveAttribute('dir', 'ltr');
  });
});
