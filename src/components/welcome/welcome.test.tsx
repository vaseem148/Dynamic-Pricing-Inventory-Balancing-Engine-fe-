import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '~/i18n';
import { HeroLabel } from './hero-label';
import { useReason } from './reason';
import { Roles } from './roles';
import { learning, samples, truth } from './samples';

const go = vi.fn();
const send = vi.fn<(request: Request) => Promise<Response>>();
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => go }));
vi.mock('~/lib/api/send', () => ({ send: (request: Request) => send(request) }));

/** In small steps, so that the page draws itself in between as it does in a browser. */
async function passes(ms: number) {
  for (let left = ms; left > 0; left -= 200) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(Math.min(200, left));
    });
  }
}
const device = ({ calm }: { calm: boolean }) => {
  vi.stubGlobal('matchMedia', () => ({ matches: calm }));
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  go.mockReset();
  send.mockReset();
});

describe('the examples on the welcome page', () => {
  it('are proposals: another price, on the curve, that earns more than today', () => {
    expect(samples.length).toBeGreaterThanOrEqual(4);
    for (const { now, next, gain, curve } of samples) {
      const at = (price: number) => curve.find(([one]) => one === price)?.[1];
      expect(next).not.toBe(now);
      expect(at(now)).toBeDefined();
      expect(at(next)).toBeGreaterThan(at(now) ?? 0);
      expect(gain).toBeGreaterThan(0);
    }
    expect(learning.weeks.length).toBeGreaterThan(50);
    expect(truth.covered).toBeGreaterThan(50);
  });

  it('each have a sentence for their reason in both languages', () => {
    function Reasons() {
      const reasonOf = useReason();
      return samples.map((one) => <p key={one.product.id}>{reasonOf(one.reason)}</p>);
    }
    for (const locale of ['en', 'ar'] as const) {
      const { container, unmount } = render(
        <LocaleProvider locale={locale}>
          <Reasons />
        </LocaleProvider>,
      );
      for (const sentence of container.querySelectorAll('p')) {
        expect(sentence.textContent.length).toBeGreaterThan(20);
        expect(sentence.textContent).not.toMatch(/[{}]|welcome\./);
      }
      unmount();
    }
  });
});

describe('HeroLabel', () => {
  const active = () => document.querySelector('[aria-hidden="false"] .esl');
  const priceOf = (fils: number) => `AED ${(fils / 100).toFixed(2)}`;
  const [first, second] = samples;

  it('shows the price of today, then the new one, then walks on to the next label', async () => {
    device({ calm: false });
    render(<HeroLabel />);
    expect(active()).toHaveTextContent(priceOf(first?.now ?? 0));
    await passes(3_000);
    expect(active()).toHaveTextContent(priceOf(first?.next ?? 0));
    await passes(6_500);
    expect(active()).toHaveTextContent(second?.product.name.en ?? '');
  });

  it('can be stopped, and does not go on by itself then', async () => {
    device({ calm: false });
    render(<HeroLabel />);
    fireEvent.click(screen.getByRole('button', { name: 'Stop the examples' }));
    await passes(30_000);
    expect(active()).toHaveTextContent(priceOf(first?.next ?? 0));
    expect(screen.getByRole('button', { name: 'Show more examples' })).toBeInTheDocument();
  });

  it('stands still for people who asked their device for less motion', async () => {
    device({ calm: true });
    render(<HeroLabel />);
    await passes(30_000);
    expect(active()).toHaveTextContent(priceOf(first?.next ?? 0));
  });
});

describe('Roles', () => {
  const answer = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const show = (children: ReactNode) =>
    render(<QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>);
  const signIns = () => send.mock.calls.filter(([request]) => request.method === 'POST').length;

  it('goes in by itself when a sleeping service has woken up', async () => {
    let asleep = true;
    send.mockImplementation((request) =>
      Promise.resolve(
        request.method === 'GET'
          ? answer(401, { code: 'not_signed_in' })
          : asleep
            ? answer(503, { code: 'warming_up' })
            : answer(201, { role: 'store' }),
      ),
    );
    show(<Roles />);
    fireEvent.click(screen.getByRole('button', { name: /Store manager/ }));
    await passes(10);
    expect(screen.getByRole('status')).toHaveTextContent('The service is waking up');
    asleep = false;
    await passes(3_100);
    expect(signIns()).toBe(2);
    expect(go).toHaveBeenCalledWith({ href: '/fresh' });
  });

  it('says what is wrong when asking again would not help', async () => {
    send.mockImplementation((request) =>
      Promise.resolve(answer(request.method === 'GET' ? 401 : 429, { code: 'too_many_requests' })),
    );
    show(<Roles />);
    fireEvent.click(screen.getByRole('button', { name: /Viewer/ }));
    await passes(10);
    expect(screen.getByRole('status')).not.toHaveTextContent('waking');
    expect(screen.getByRole('status')).toHaveClass('text-loss');
    expect(go).not.toHaveBeenCalled();
  });
});
