// Showcase CI Contract Stub — lightweight pipeline harness for running generated unit specs.
export interface PerliteDbDelegate {
  create(args: Record<string, unknown>): Promise<Record<string, unknown>>;
  update(args: Record<string, unknown>): Promise<Record<string, unknown>>;
  delete(args: Record<string, unknown>): Promise<Record<string, unknown>>;
  findFirst(args?: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  findUnique(args: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  findMany(args?: Record<string, unknown>): Promise<Record<string, unknown>[]>;
}

export type PerliteDbClient = {
  [modelName: string]: PerliteDbDelegate;
} & {
  $transaction?: <T>(fn: (tx: PerliteDbClient) => Promise<T>) => Promise<T>;
};

export interface PerliteContext {
  db: PerliteDbClient | object;
  user?: {
    id?: string;
    sub?: string;
    tenantId?: string | null;
    roles?: string[];
    [key: string]: unknown;
  };
  tenantId?: string | null;
  logger?: {
    debug?: (msg: string, ...args: unknown[]) => void;
    log?: (msg: string, ...args: unknown[]) => void;
    info?: (msg: string, ...args: unknown[]) => void;
    warn?: (msg: string, ...args: unknown[]) => void;
    error?: (msg: string, ...args: unknown[]) => void;
  };
  eventBus?: {
    publish?: (topic: string, payload: unknown) => Promise<void> | void;
  };
  crypto?: {
    encrypt?: (val: string) => Promise<string> | string;
    decrypt?: (val: string) => Promise<string> | string;
  };
  entityName?: string;
  [key: string]: unknown;
}

interface PerliteActionScope<TData = unknown> {
  data: TData;
  db: PerliteDbClient;
  user?: PerliteContext['user'];
  tenantId?: string | null;
}

interface PipelineOptions<TData = unknown> {
  entityName: string;
  functionName: string;
  ctx: PerliteContext;
  data?: TData;
  isMutation?: boolean;
}

export function createPipeline<TData = unknown>(options: PipelineOptions<TData>) {
  const db = options.ctx.db as PerliteDbClient;
  return {
    result: undefined as unknown,
    logEntry(): void {},
    logExit(): void {},
    async executeActionPoint<T>(
      _name: string,
      handler: (scope: PerliteActionScope<TData>) => Promise<T> | T,
      overrideDb?: PerliteDbClient
    ): Promise<T> {
      return await handler({
        data: (options.data ?? {}) as TData,
        db: overrideDb ?? db,
        user: options.ctx.user,
        tenantId: options.ctx.tenantId,
      });
    },
    async executeTransaction<T>(handler: (txScope: { db: PerliteDbClient }) => Promise<T>): Promise<T> {
      if (typeof db.$transaction === 'function') {
        return await db.$transaction((tx) => handler({ db: tx }));
      }
      return await handler({ db });
    },
    async executeFailureHook(
      _name: string,
      handler: (scope: PerliteActionScope<TData>) => Promise<void> | void,
      _error: unknown
    ): Promise<void> {
      await handler({
        data: (options.data ?? {}) as TData,
        db,
        user: options.ctx.user,
        tenantId: options.ctx.tenantId,
      });
    },
  };
}
