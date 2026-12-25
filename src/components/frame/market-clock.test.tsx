import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { TipProvider } from '../ui/tooltip';
import { MarketClock, NextEvent } from './market-clock';

const clock: Api['Clock'] = {
  day: '2027-02-01',
  day_number: 14,
  last_day_number: 59,
  playing: false,
  closing: false,
  seconds_per_day: 60,
  seconds_passed: 15,
};

function show(more: Partial<Api['Clock']> = {}, locale: 'en' | 'ar' = 'en') {
  const does = { onPlay: vi.fn(), onNextDay: vi.fn(), onStartAgain: vi.fn() };
  render(
    <LocaleProvider locale={locale}>
      <TipProvider>
        <MarketClock clock={{ ...clock, ...more }} {...does} />
      </TipProvider>
    </LocaleProvider>,
  );
  return does;
}

describe('MarketClock', () => {
  it('says the day, how many there are, and how much of it is over', () => {
    show();
    expect(screen.getByText(/Monday 1 February 2027/)).toBeInTheDocument();
    expect(screen.getByText(/Day 15 of 60/)).toHaveTextContent('25% of the day is over');
  });

  it('lets the time pass, stops it, and goes to the next day', () => {
    const { onPlay, onNextDay } = show();
    fireEvent.click(screen.getByRole('button', { name: 'Let the day pass' }));
    expect(onPlay).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('button', { name: 'Next day' }));
    expect(onNextDay).toHaveBeenCalledOnce();
  });

  it('offers nothing while the night is worked out', () => {
    show({ closing: true });
    expect(screen.getByText('Night in the shops')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next day' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Let the day pass' })).toBeNull();
  });

  it('leads back to the beginning when the market has ended', () => {
    const { onStartAgain } = show({ day: '2027-03-19', day_number: 60 });
    expect(screen.getByText(/The market has ended/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    expect(onStartAgain).toHaveBeenCalledOnce();
  });

  it('still has its last day: only after that it ends', () => {
    show({ day: '2027-03-18', day_number: 59 });
    expect(screen.getByRole('button', { name: 'Next day' })).toBeEnabled();
  });
});

describe('NextEvent', () => {
  const ramadan: Api['EventSoon'] = {
    code: 'ramadan',
    name: { en: 'Ramadan', ar: 'رمضان' },
    starts: '2027-02-08',
    ends: '2027-03-09',
    days_until: 7,
    depends_on_the_moon: true,
    strongest_category_id: 1,
    strongest_percent: 40,
  };
  it('counts the days in both languages', () => {
    const { unmount } = render(<NextEvent event={ramadan} />);
    expect(screen.getByText('Ramadan in 7 days')).toBeInTheDocument();
    unmount();
    render(
      <LocaleProvider locale="ar">
        <NextEvent event={ramadan} />
      </LocaleProvider>,
    );
    expect(screen.getByText(/رمضان/)).toHaveTextContent('أيام');
  });
  it('says until when an event goes that has begun', () => {
    render(<NextEvent event={{ ...ramadan, days_until: 0 }} />);
    expect(screen.getByText(/Ramadan: until/)).toHaveTextContent('9 Mar');
  });
});
