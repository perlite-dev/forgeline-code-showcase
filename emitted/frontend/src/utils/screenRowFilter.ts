// Showcase CI Contract Stub — Perlite runtime internals remain private.
interface RowFilterRule {
  listenSignals?: Array<{ signal: string; mapping?: Record<string, string> }>;
  respectFilterQuery?: boolean;
}

export function filterScreenRows(
  rows: Record<string, unknown>[],
  _signals: Record<string, unknown>,
  _rule?: RowFilterRule
): Record<string, unknown>[] {
  return rows;
}
