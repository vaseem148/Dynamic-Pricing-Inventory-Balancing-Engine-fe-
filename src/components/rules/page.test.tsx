import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Api } from '~/lib/api/client';
import { get, sent, visit } from '~/test-desk';
import { LogPage } from '../log/page';
import { RulesPage } from './page';

vi.mock('~/lib/api/send', async () => ({ send: (await import('~/test-desk')).send }));

describe('the rules', () => {
  it('say what a limit means while it is moved, and count only when they are saved', async () => {
    await visit(<RulesPage />);
    const before = 'What costs AED 10.00 stands on the shelf for AED 11.42 or more.';
    expect(await screen.findByText(before)).toBeVisible();
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Least margin' }), { key: 'ArrowRight' });
    expect(await screen.findByText('1 rule changed, not saved yet')).toBeVisible();
    expect(screen.queryByText(before)).toBeNull();
    expect(sent()).toEqual([]);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(sent()).toHaveLength(1);
    });
    const { rules, usual } = await get<Api['RulesPage']>('/rules');
    expect(rules.least_margin_percent).toBeGreaterThan(usual.least_margin_percent);
    expect({ ...rules, least_margin_percent: usual.least_margin_percent }).toEqual(usual);
  });

  it('are only read by an analyst', async () => {
    await visit(<RulesPage />, { role: 'analyst' });
    expect(await screen.findByText(/^Only a pricing manager changes the rules/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
  });
});

describe('the log', () => {
  it('has words for everything that is in it, never the name of a code', async () => {
    const { container } = await visit(<LogPage />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Who did what' })).toBeVisible();
    expect((await get<Api['LogPage']>('/log')).items.length).toBeGreaterThan(5);
    expect(container.textContent).not.toMatch(/[a-z]+_[a-z]+|undefined|NaN/);
  });
});
