export interface PendingOrderSubmission {
  owner: string;
  chain: number;
  token: string;
  group: string;
  nonces: string[];
  at: number;
  activeParts?: string[];
  completedParts?: string[];
  incompleteParts?: string[];
}
export type SubmissionState = 'found' | 'missing' | 'waiting' | 'partial';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type Prepared = {group: string; orders: {order: Record<string, unknown>}[]};
export const ARRIVES_MS: number;
export const SUBMISSION_WORDS: Record<SubmissionState, string>;
export function submissionKey(owner: string, chain: number, token: string): string;
export function rememberSubmission(
  store: Store | undefined,
  p: Prepared,
  owner: string,
  chain: number,
  token: string
): PendingOrderSubmission;
export function pendingSubmission(
  store: Store | undefined,
  owner: string,
  chain: number,
  token: string
): PendingOrderSubmission | undefined;
export function forgetSubmission(store: Store | undefined, p: PendingOrderSubmission): void;
export function submissionState(
  p: PendingOrderSubmission,
  rows: Record<string, unknown>[],
  now?: number
): SubmissionState;
export function submissionMessage(state: SubmissionState, p?: PendingOrderSubmission): string;
export function checkSubmission(
  store: Store | undefined,
  p: PendingOrderSubmission,
  list: (wallet: string, chain: string) => Promise<Record<string, unknown>[]>
): Promise<SubmissionState>;
export function submissionRefused(error: unknown): boolean;
export function acknowledgeSubmission<T>(value: T, p: Prepared): T;
