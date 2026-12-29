type Read = (method: string, params: unknown[]) => Promise<unknown>;
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined;
export declare function approvalFate(
  approval: { hash: string; owner: string; at?: number; nonce?: string }, read: Read, now?: number
): Promise<{ state: 'settled' | 'waiting' | 'unseen'; at: number; nonce?: string }>;
export declare function approvalNumber(
  approval: { hash: string; owner: string }, read: Read, wanted?: () => boolean, wait?: (ms: number) => Promise<unknown>
): Promise<string | undefined>;
export declare function grantedAmount(receipt: unknown, of: { owner: string; token: string; spender: string }): bigint | null;
export declare function approvalUnchecked(storage: Pick<Storage, 'getItem'> | undefined, owner: string,
  chain: string | number, token: string): boolean;
export declare function markApproval(storage: Store, owner: string, chain: string | number, token: string, unchecked: boolean): void;
export declare function shortApproval(cause?: unknown): Error;
export declare function insufficientApproval(): Error;
