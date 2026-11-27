// Showcase CI Contract Stub — Perlite runtime internals remain private.
interface PerliteEntityStoreState {
  dataStore: Record<string, Record<string, unknown>[]>;
  isLoading: boolean;
  error: unknown;
  refreshAll: () => Promise<void>;
  mutateRecord: (entity: string, data: Record<string, unknown>, isUpdate: boolean) => Promise<unknown>;
  deleteRecord: (entity: string, id: string) => Promise<unknown>;
  executeEntityFunction: (
    entity: string,
    fnName: string,
    payload?: Record<string, unknown>,
    id?: string
  ) => Promise<unknown>;
}

export function usePerliteEntityStore(_entities: string[]): PerliteEntityStoreState {
  return {
    dataStore: {},
    isLoading: false,
    error: null,
    refreshAll: async () => undefined,
    mutateRecord: async () => undefined,
    deleteRecord: async () => undefined,
    executeEntityFunction: async () => undefined,
  };
}
