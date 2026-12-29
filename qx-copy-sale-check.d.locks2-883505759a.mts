export function copySaleCheck(options: {
  spend: bigint | string;
  out: bigint | string;
  read: (tokens: bigint) => Promise<bigint | string | null | undefined>;
}): Promise<'pass' | 'fail' | 'unknown'>;
export const COPY_SALE_WAIT: string;
