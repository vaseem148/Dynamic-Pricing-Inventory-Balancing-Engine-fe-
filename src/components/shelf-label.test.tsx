import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ShelfLabel } from './shelf-label';

const label = (fils: number, more: Partial<Parameters<typeof ShelfLabel>[0]> = {}) => (
  <ShelfLabel
    productId={17}
    name="Basmati rice"
    detail="Sahra · 5 kg"
    perUnit="6.99 / kg"
    fils={fils}
    {...more}
  />
);

function device({ calm }: { calm: boolean }) {
  vi.stubGlobal('matchMedia', () => ({ matches: calm }));
}

describe('ShelfLabel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('turns black and white before it shows a new price, as e-paper does', () => {
    device({ calm: false });
    const { container, rerender } = render(label(3495));
    const screenOf = () => container.querySelector('.esl-screen');
    expect(screenOf()).toHaveAttribute('data-refreshing', 'false');

    rerender(label(3350));
    expect(screenOf()).toHaveAttribute('data-refreshing', 'true');
    expect(screen.getByText('AED 34.95')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText('AED 33.50')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screenOf()).toHaveAttribute('data-refreshing', 'false');
  });

  it('ends at the last price when two changes follow each other quickly', () => {
    device({ calm: false });
    const { rerender } = render(label(3495));
    rerender(label(3350));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender(label(3295));
    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(screen.getByText('AED 32.95')).toBeInTheDocument();
  });

  it('shows the new price at once to people who asked for less motion', () => {
    device({ calm: true });
    const { rerender } = render(label(3495));
    rerender(label(3350));
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText('AED 33.50')).toBeInTheDocument();
  });

  it('says in words that a label does not answer', () => {
    device({ calm: false });
    render(label(3495, { state: 'silent' }));
    expect(screen.getByText('Does not answer, shows the old price')).toBeInTheDocument();
  });
});
