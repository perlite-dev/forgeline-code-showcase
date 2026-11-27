// Showcase CI Contract Stub — Perlite runtime internals remain private.
export function bindQueryResultToScope(
  scope: Record<string, unknown>,
  _entity: string,
  explicitVar: string | undefined,
  val: unknown
): string {
  const target = scope['fn'] && typeof scope['fn'] === 'object'
    ? (scope['fn'] as Record<string, unknown>)
    : scope;
  const key = explicitVar || 'record';
  Reflect.set(target, key, val);
  return key;
}
