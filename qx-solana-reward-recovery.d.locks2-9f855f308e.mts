export interface RewardReceipt {
  requestId: string;
  signature: string;
}
export function createSwapRewardRecovery(options: { storage?: () => Storage; reconcile(row: RewardReceipt): Promise<{ credited: boolean }> }): {
  read(): RewardReceipt[];
  record(requestId: string, result: { signature: string; rewards?: { credited: boolean } }): void;
  run(): Promise<void>;
};
