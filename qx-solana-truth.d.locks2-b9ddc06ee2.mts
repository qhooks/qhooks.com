export interface SolTradeReview {
  owner: string;
  mint: string;
  decimals: number;
  side: 'buy' | 'sell';
}
export function solTradeReceiptMatches(transaction: unknown, signature: string, trade?: SolTradeReview): boolean;
export function validSolSignature(value: unknown): value is string;
export function validSolHeight(value: unknown): value is number;
export function mintPrecision(value: unknown): number | null;
export function solMessageId(encoded: string): Promise<string>;
export function solMessage(encoded: string): string;
export function signedSolSignature(encoded: string): string | null;
export function solPriceImpact(order: unknown): number | null;
export function solReceiptDelta(transaction: unknown, signature: string, owner: string,
  mint: string, decimals: number, side: 'buy' | 'sell'): bigint | null;
export interface SolanaJournalRow {
  signature: string | null;
  attemptId?: string;
  expectedMessage?: string;
  eligible?: boolean;
  lastValidBlockHeight?: number | null;
  side: 'buy' | 'sell';
  decimals?: number;
  requestId?: string;
}
export function solanaJournal(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): {
  read(owner: string, mint: string): SolanaJournalRow | null;
  save(owner: string, mint: string, row: SolanaJournalRow): void;
  reserve(owner: string, mint: string, row: SolanaJournalRow): Promise<SolanaJournalRow>;
  clear(owner: string, mint: string, attemptId: string): void;
};
export function readSolSettlement(fetchImpl: typeof fetch, signature: string, lastValidBlockHeight?: number | null,
  expectedMessage?: string, options?: {timeoutMs?: number; trade?: SolTradeReview}): Promise<{
  signature: string | null;
  attemptId?: string;
  expectedMessage?: string;
  eligible?: boolean; state: 'checking' | 'sent' | 'reverted'; transaction: unknown;
}>;
