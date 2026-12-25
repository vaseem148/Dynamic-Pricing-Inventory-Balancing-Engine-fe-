import type { components } from './schema';

type Api = components['schemas'];
export type ProblemDocument = Api['ProblemDocument'];

/** An answer of the API that is not a yes. `code` never changes and chooses the sentence that the visitor reads; `detail`
 *  is English, for the person who looks into the console. */
export class ApiProblem extends Error {
  override name = 'ApiProblem';
  readonly status: number;
  readonly code: string;
  readonly fields: readonly Api['FieldError'][];
  /** How long to wait, when the API asked for it. */
  readonly waitSeconds: number | undefined;

  constructor(problem: Partial<ProblemDocument> & { status: number }, waitSeconds?: number) {
    super(problem.detail ?? `The API answered ${String(problem.status)}`);
    this.status = problem.status;
    this.code = problem.code ?? 'unknown';
    this.fields = problem.errors ?? [];
    this.waitSeconds = waitSeconds;
  }
}

/** Codes of a 409 that have a sentence of their own: what was asked for was right, but not at this moment. */
const REFUSALS = [
  'too_late',
  'already_decided',
  'against_a_rule',
  'market_over',
  'in_experiment',
  'price_is_moving',
  'replaced',
  'not_started',
  'too_many',
] as const;
type Refusal = (typeof REFUSALS)[number];

/** What an error means for the visitor. Several codes of the API lead to the same sentence and the same way out. */
export type ProblemKind =
  | 'api_unreachable'
  | 'warming_up'
  | 'offline'
  | 'not_signed_in'
  | 'not_allowed'
  | 'not_found'
  | Refusal
  | 'not_valid'
  | 'too_often'
  | 'not_built'
  | 'unknown';

const KIND_OF_STATUS: Record<number, ProblemKind> = {
  401: 'not_signed_in',
  403: 'not_allowed',
  404: 'not_found',
  422: 'not_valid',
  429: 'too_often',
  501: 'not_built',
  502: 'api_unreachable',
  503: 'api_unreachable',
  504: 'api_unreachable',
};

export function kindOf(error: unknown): ProblemKind {
  if (error instanceof ApiProblem) {
    const refusal = REFUSALS.find((code) => code === error.code);
    if (refusal) return refusal;
    if (error.code === 'warming_up') return 'warming_up';
    return KIND_OF_STATUS[error.status] ?? 'unknown';
  }
  // fetch throws a TypeError when no answer came at all.
  return error instanceof TypeError ? 'offline' : 'unknown';
}

/** The rule that does not allow something, when the API named one. */
export const ruleOf = (error: unknown): Api['RuleCheck']['code'] | undefined =>
  error instanceof ApiProblem && error.code === 'against_a_rule'
    ? (error.fields[0]?.code as Api['RuleCheck']['code'] | undefined)
    : undefined;

/** Would the same question have another answer a moment later? */
export const worthAnotherTry = (error: unknown) =>
  ['api_unreachable', 'warming_up', 'offline', 'unknown'].includes(kindOf(error));

/** Throws what openapi-fetch returns as an error, so that TanStack Query and the loaders see it. */
export async function unwrap<Data>(
  asked: Promise<{ data?: Data; error?: unknown; response: Response }>,
): Promise<Data> {
  const { data, error, response } = await asked;
  if (response.ok) return data as Data;
  const wait = Number(response.headers.get('retry-after'));
  const document = typeof error === 'object' && error !== null ? error : {};
  throw new ApiProblem({ ...document, status: response.status }, wait > 0 ? wait : undefined);
}
