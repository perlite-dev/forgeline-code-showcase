// Showcase CI Contract Stub — Perlite runtime internals remain private.
import type { MutableRefObject } from 'react';

interface ScreenActionDbEntityDelegate {
  findMany: (args?: Record<string, unknown>) => Promise<Record<string, unknown>[]>;
  findFirst: (args?: Record<string, unknown>) => Promise<Record<string, unknown> | null>;
  findUnique: (args?: Record<string, unknown>) => Promise<Record<string, unknown> | null>;
  create: (args: { data: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  update: (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  delete: (args: { where: Record<string, unknown> }) => Promise<Record<string, unknown>>;
}

type ScreenActionDbDelegate = Record<string, ScreenActionDbEntityDelegate>;

interface ScreenActionEventBus {
  publish: (signalName: string, payload?: unknown) => void;
  emit: (signalName: string, payload?: unknown) => void;
}

interface ScreenActionRuntimeCtx {
  db: ScreenActionDbDelegate;
  eventBus: ScreenActionEventBus;
  signals: Record<string, unknown>;
  emitSignal: (signal: string, payload?: unknown) => void;
  record: Record<string, unknown>;
  data: Record<string, unknown>;
}

interface CreateScreenActionContextArgs {
  payload?: Record<string, unknown>;
  stateRef?: MutableRefObject<{ dataStore: Record<string, Record<string, unknown>[]>; signals: Record<string, unknown> }>;
  dataStore: Record<string, Record<string, unknown>[]>;
  signals: Record<string, unknown>;
  emitSignal: (signal: string, payload?: unknown) => void;
  mutateRecord: (entity: string, data: Record<string, unknown>, isUpdate: boolean) => Promise<unknown>;
  deleteRecord?: (entity: string, id: string) => Promise<unknown>;
  executeEntityFunction?: (entity: string, fnName: string, payload?: Record<string, unknown>, id?: string) => Promise<unknown>;
  defaultEntity?: string;
}

export function createScreenActionContext(_args: CreateScreenActionContextArgs) {
  const emptyDelegate: ScreenActionDbEntityDelegate = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async () => ({}),
    update: async () => ({}),
    delete: async () => ({}),
  };
  const db = new Proxy<ScreenActionDbDelegate>({}, { get: () => emptyDelegate });
  const ctx: ScreenActionRuntimeCtx = {
    db,
    eventBus: { publish: () => undefined, emit: () => undefined },
    signals: _args.signals,
    emitSignal: _args.emitSignal,
    record: {},
    data: _args.payload ?? {},
  };
  return {
    __sharedCore: {},
    __apSignalsProxy: _args.signals,
    __queryDbRows: async () => [] as Record<string, unknown>[],
    __invokeEntityFunction: async () => undefined,
    ctx,
    context: ctx,
    promptValue: async () => null as string | null,
    nextSequence: async () => 'SEQ-0001',
    record: {} as Record<string, unknown>,
    data: (_args.payload ?? {}) as Record<string, unknown>,
    selectedRows: [] as Record<string, unknown>[],
  };
}
