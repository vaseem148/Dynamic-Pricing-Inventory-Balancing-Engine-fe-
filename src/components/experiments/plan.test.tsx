import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Api } from '~/lib/api/client';
import { get, sent, visit } from '~/test-desk';
import { ExperimentsPage } from './list';

const go = vi.fn();
vi.mock('~/lib/api/send', async () => ({ send: (await import('~/test-desk')).send }));
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: string }) => <a>{children}</a>,
  useNavigate: () => go,
}));

const page = <ExperimentsPage planning product={undefined} onPlanning={vi.fn()} />;

describe('a new experiment', () => {
  it('starts only when its plan is known, with the price that is on the page', async () => {
    await visit(page);
    const sheet = await screen.findByRole('dialog');
    const start = within(sheet).getByRole('button', { name: 'Start tomorrow' });
    expect(start).toBeDisabled();

    const { items } = await get<Api['ProductList']>('/products');
    const taken = (await get<Api['ExperimentList']>('/experiments')).items.map((one) => one.product_id);
    const product = items.find((one) => !taken.includes(one.id));
    fireEvent.change(within(sheet).getByRole('searchbox'), { target: { value: product?.name.en } });
    const [first] = await within(sheet).findAllByRole('button', {
      name: new RegExp(product?.name.en ?? '-'),
    });
    fireEvent.click(first ?? document.body);
    expect(start).toBeDisabled();
    await waitFor(() => {
      expect(start).toBeEnabled();
    });
    const begun = () => sent().filter((one) => one.path === '/experiments');
    expect(begun()).toEqual([]);

    fireEvent.click(start);
    await waitFor(() => {
      expect(go).toHaveBeenCalled();
    });
    expect(begun()).toHaveLength(1);
    const asked = begun()[0]?.body as Api['PlanExperiment'];
    const made = (await get<Api['ExperimentList']>('/experiments')).items.find(
      (one) => one.product_id === asked.product_id,
    );
    expect(made).toMatchObject({ state: 'planned', b_fils: asked.b_fils, days: asked.days });
  });
});
