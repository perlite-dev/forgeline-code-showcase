// Showcase CI Contract Stub — Perlite runtime internals remain private.
import { ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { EventBusService } from '../event-bus.service';
import { CryptoService } from '../crypto.service';
import { ViewsService } from '../views/views.service';
import { AuthenticatedRequest, AuthenticatedUser } from '../auth/auth.types';

export interface PaginatedResponse<T = Record<string, unknown>> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface AggregateBucket {
  category: string;
  value: number;
  count: number;
}

interface PrismaModelDelegate {
  findMany(args?: Record<string, unknown>): Promise<Record<string, unknown>[]>;
  findFirst(args?: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  create(args: Record<string, unknown>): Promise<Record<string, unknown>>;
  update(args: Record<string, unknown>): Promise<Record<string, unknown>>;
  delete(args: Record<string, unknown>): Promise<Record<string, unknown>>;
  groupBy(args: Record<string, unknown>): Promise<Record<string, unknown>[]>;
}

export type EntityActionModule = Record<string, unknown>;

interface ExecuteActionDispatchOptions {
  actionName: string;
  mod: EntityActionModule;
  req: AuthenticatedRequest;
  body: unknown;
  id?: string;
  tenantId?: string;
  scopedUser?: AuthenticatedUser;
  scopedTenantId?: string | null;
  record?: Record<string, unknown>;
}

export abstract class BaseEntityController {
  protected abstract readonly logger: Logger;
  protected abstract readonly entityName: string;
  protected readonly viewInclude: Record<string, boolean> = {};

  constructor(
    protected readonly prisma: PrismaService,
    protected readonly eventBus: EventBusService,
    protected readonly crypto: CryptoService,
    protected readonly viewsService?: ViewsService
  ) {}

  protected getReadDb(_readReplicaEligible = false): PrismaService {
    return this.prisma;
  }

  protected getModelDelegate(db: unknown, modelKey: string): PrismaModelDelegate {
    const delegate = db && typeof db === 'object' ? Reflect.get(db, modelKey) : undefined;
    if (!delegate || typeof delegate !== 'object') {
      throw new Error(`Prisma delegate '${modelKey}' is unavailable`);
    }
    return delegate as PrismaModelDelegate;
  }

  protected async decryptRecord(record: Record<string, unknown>): Promise<Record<string, unknown>>;
  protected async decryptRecord(record: Record<string, unknown> | null): Promise<Record<string, unknown> | null>;
  protected async decryptRecord(record: Record<string, unknown> | null): Promise<Record<string, unknown> | null> {
    return record;
  }

  protected flattenRelationRecord(record: Record<string, unknown>): Record<string, unknown> {
    return record;
  }

  protected isForbiddenError(err: unknown): boolean {
    return err instanceof ForbiddenException;
  }

  protected transformBody(body: unknown): Record<string, unknown> {
    return body && typeof body === 'object' ? { ...(body as Record<string, unknown>) } : {};
  }

  protected async dispatchEntityAction(options: ExecuteActionDispatchOptions): Promise<unknown> {
    return { success: true, action: options.actionName };
  }
}
