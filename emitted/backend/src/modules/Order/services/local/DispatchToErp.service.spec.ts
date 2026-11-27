import * as actionMod from './DispatchToErp.service';

describe('DispatchToErp service action', () => {
  it('should export an executable action function', () => {
    expect(typeof (actionMod as any).DispatchToErp === 'function' || typeof (actionMod as any).ExecuteAction === 'function' || typeof (actionMod as any)['ExecuteAction'] === 'function').toBe(true);
  });

  it('should handle execution with mock database context', async () => {
    const recordId = "11111111-1111-4111-8111-000000000001";
    const mockInput: any = {
      "approvedBy": "Test approvedBy",
      "erpReference": "Test erpReference",
      "orderNumber": "Test orderNumber",
      "orderStatus": "Test orderStatus",
      "orderTotal": 100,
      "placedBy": "Test placedBy",
      "storeNumber": "Test storeNumber",
      "submittedAt": "2026-01-15T00:00:00.000Z",
      "totalLines": 1,
      "totalUnits": 1,
      "storeId": "11111111-1111-4111-8111-000000000024",
      "id": "11111111-1111-4111-8111-000000000001"
    };
    const mockRecordOverrides: Record<string, unknown> = {
      "createdAt": "2026-01-15T00:00:00.000Z",
      "updatedAt": "2026-01-15T00:00:00.000Z",
      "approvedBy": "Test approvedBy",
      "erpReference": "Test erpReference",
      "orderNumber": "Test orderNumber",
      "orderStatus": "Test orderStatus",
      "orderTotal": 100,
      "placedBy": "Test placedBy",
      "storeNumber": "Test storeNumber",
      "submittedAt": "2026-01-15T00:00:00.000Z",
      "totalLines": 1,
      "totalUnits": 1,
      "storeId": "11111111-1111-4111-8111-000000000024"
    };
    const mockFindManyOverrides: Record<string, Record<string, unknown>[]> = {};
    const mockDbModelOverrides: Record<string, Record<string, unknown>> = {};
    const nullOnFindFirstFields: string[] = [];
    const aggregateSumFields: Record<string, number> = {"amount":100,"totalAmount":100};

    const hydrateIsoDates = (source: Record<string, unknown>): Record<string, unknown> => {
      const hydrated: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(source)) {
        hydrated[k] = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v) ? new Date(v) : v;
      }
      return hydrated;
    };

    const buildMockRecord = (modelName: string, extra?: unknown): Record<string, unknown> => {
      const lower = modelName.toLowerCase();
      const base: Record<string, unknown> = {
        id: recordId,
        tenantId: 'test-tenant-id',
        deletedAt: null,
        isActive: true,
        status: 'OPEN',
        version: 1,
        amount: 100,
        totalAmount: 100,
        createdBy: 'seed-creator-user',
        createdAt: new Date('2026-01-15T00:00:00.000Z'),
        updatedAt: new Date('2026-01-15T00:00:00.000Z'),
      };
      const perModelKey = Object.keys(mockDbModelOverrides).find((k) => k.toLowerCase() === lower);
      if (perModelKey) Object.assign(base, hydrateIsoDates(mockDbModelOverrides[perModelKey]));
      if (lower === 'order') Object.assign(base, mockRecordOverrides);
      if (extra && typeof extra === 'object') Object.assign(base, extra);
      return base;
    };

    const shouldReturnNullOnFindFirst = (modelName: string, args?: unknown): boolean => {
      const where = (args as Record<string, unknown> | undefined)?.where as Record<string, unknown> | undefined;
      if (!where || typeof where !== 'object') return false;
      if (where.parentId !== undefined) return true;
      for (const field of nullOnFindFirstFields) {
        if (where[field] !== undefined) return true;
      }
      if (where.NOT !== undefined) return true;
      if (where.id && typeof where.id === 'object' && 'not' in where.id && (where.id as Record<string, unknown>).not !== '') return true;
      const whereJson = JSON.stringify(where);
      if (whereJson.includes('"startsWith"')) return true;
      return false;
    };

    const modelMockCache = new Map<string, Record<string, unknown>>();
    const getModelMock = (modelName: string) => {
      const cached = modelMockCache.get(modelName);
      if (cached) return cached;
      const methods: Record<string, unknown> = {
        create: vi.fn(async (args?: { data?: Record<string, unknown> }) => buildMockRecord(modelName, args?.data)),
        createMany: vi.fn(async (args?: { data?: unknown[] }) => ({ count: Array.isArray(args?.data) ? args.data.length : 1 })),
        update: vi.fn(async (args?: { data?: Record<string, unknown> }) => buildMockRecord(modelName, args?.data)),
        updateMany: vi.fn(async () => ({ count: 1 })),
        upsert: vi.fn(async (args?: { update?: Record<string, unknown>; create?: Record<string, unknown> }) =>
          buildMockRecord(modelName, args?.update || args?.create)
        ),
        delete: vi.fn(async () => buildMockRecord(modelName)),
        deleteMany: vi.fn(async () => ({ count: 1 })),
        findUnique: vi.fn(async () => buildMockRecord(modelName)),
        findUniqueOrThrow: vi.fn(async () => buildMockRecord(modelName)),
        findFirst: vi.fn(async (args?: unknown) =>
          shouldReturnNullOnFindFirst(modelName, args) ? null : buildMockRecord(modelName)
        ),
        findFirstOrThrow: vi.fn(async (args?: unknown) =>
          shouldReturnNullOnFindFirst(modelName, args) ? null : buildMockRecord(modelName)
        ),
        findMany: vi.fn(async () => {
          const overrideKey = Object.keys(mockFindManyOverrides).find((k) => k.toLowerCase() === modelName.toLowerCase());
          if (overrideKey) return mockFindManyOverrides[overrideKey].map((item) => ({ ...item }));
          return [buildMockRecord(modelName)];
        }),
        count: vi.fn(async (args?: { where?: { parentId?: unknown } }) => {
          const overrideKey = Object.keys(mockFindManyOverrides).find((k) => k.toLowerCase() === modelName.toLowerCase());
          if (overrideKey) return mockFindManyOverrides[overrideKey].length;
          if (modelName.toLowerCase() === 'order' && args?.where?.parentId !== undefined) return 0;
          return 1;
        }),
        aggregate: vi.fn(async () => ({
          _sum: { ...aggregateSumFields },
          _count: { _all: 1, id: 1 },
          _avg: { amount: 100 },
          _min: { amount: 100 },
          _max: { amount: 100 },
        })),
        groupBy: vi.fn(async () => []),
      };
      modelMockCache.set(modelName, methods);
      return methods;
    };

    const dbProxy: any = new Proxy(
      {
        $transaction: vi.fn(async (cbOrList: unknown) =>
          typeof cbOrList === 'function' ? cbOrList(dbProxy) : Promise.all(cbOrList as Promise<unknown>[])
        ),
        $queryRaw: vi.fn(async () => []),
        $executeRaw: vi.fn(async () => 1),
      },
      {
        get(target, prop: string | symbol) {
          if (typeof prop === 'symbol' || prop in target) return (target as Record<string | symbol, unknown>)[prop];
          if (prop === 'then') return undefined;
          return getModelMock(String(prop));
        },
      }
    );

    const mockCtx: any = {
      id: recordId,
      record: buildMockRecord('order'),
      db: dbProxy,
      eventBus: { emit: vi.fn(async () => undefined), publish: vi.fn(async () => undefined) },
      crypto: { encrypt: vi.fn(async (v: unknown) => v), decrypt: vi.fn(async (v: unknown) => v) },
      logger: { log: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
      guardCallback: vi.fn(async () => true),
      user: {
        id: 'test-user',
        sub: 'test-user',
        roles: ["Admin","SuperAdmin","Accountant","Controller"],
        tenantId: 'test-tenant-id',
      },
      tenantId: 'test-tenant-id',
    };
    const fn = (actionMod as any).DispatchToErp || (actionMod as any).ExecuteAction || (actionMod as any)['ExecuteAction'];
    expect(typeof fn).toBe('function');

    const result = fn === (actionMod as any).ExecuteAction
      ? await fn('DispatchToErp', mockInput, mockCtx)
      : await fn(mockInput, mockCtx);
    expect(result).toBeDefined();
  });
});
