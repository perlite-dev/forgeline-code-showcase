import { Injectable, Logger, Optional, ForbiddenException } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../../prisma.service';
import { EventBusService } from '../../../system/event-bus.service';
import { CryptoService } from '../../../system/crypto.service';
import { createTenantScopedDbProxy } from '../../../system/security/tenant-db-proxy';
import * as targetServiceMod from '../services/local/SyncProductFromPim.service';

type TriggerServiceModule = Record<string, (...args: unknown[]) => Promise<unknown>>;

@Injectable()
export class OnProductCatalogueSyncListener {
  private readonly logger = new Logger(OnProductCatalogueSyncListener.name);
  private readonly cryptoService?: CryptoService;

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBusService,
    @Optional() private readonly crypto?: CryptoService
  ) {
    this.cryptoService = this.crypto;
  }

  @OnEvent('ProductCatalogueSync')
  async handleTriggerEvent(eventPayload: Record<string, unknown>) {
    this.logger.log(`⚡ [Trigger Listener] Intercepted event "ProductCatalogueSync" targeting ProductMaster.SyncProductFromPim`);
    const rawPayload = eventPayload['payload'];
    const payload = (rawPayload && typeof rawPayload === 'object' ? rawPayload : eventPayload) as Record<string, unknown>;
    const topTenantId = typeof eventPayload['tenantId'] === 'string' && eventPayload['tenantId'].trim() !== ''
      ? eventPayload['tenantId'].trim()
      : undefined;
    const nestedTenantId = payload !== eventPayload && typeof payload['tenantId'] === 'string' && payload['tenantId'].trim() !== ''
      ? payload['tenantId'].trim()
      : undefined;
    if (topTenantId && nestedTenantId && topTenantId !== nestedTenantId) {
      throw new ForbiddenException('Event tenantId mismatch between top-level envelope and payload');
    }
    const scopedTenantId = topTenantId ?? nestedTenantId;
    try {
      const id = eventPayload?.id as string;
      const data = ((eventPayload['data'] && typeof eventPayload['data'] === 'object' ? eventPayload['data'] : eventPayload) as Record<string, unknown>);
      const ctx = {
        db: createTenantScopedDbProxy(this.prisma, { tenantId: scopedTenantId }),
        eventBus: this.eventBus,
        ...(this.cryptoService ? { crypto: this.cryptoService } : {}),
        entityName: 'ProductMaster',
        ...(scopedTenantId ? { tenantId: scopedTenantId } : {}),
      };
      const mod = targetServiceMod as unknown as TriggerServiceModule;
      if (typeof mod.SyncProductFromPim === 'function') {
        if (['DeleteOne', 'Delete', 'SoftDeleteToggle', 'Restore'].includes('SyncProductFromPim')) {
          await mod.SyncProductFromPim(id, ctx);
        } else if (['UpdateOne', 'Update', 'TransitionState'].includes('SyncProductFromPim')) {
          await mod.SyncProductFromPim(id, data, ctx);
        } else {
          await mod.SyncProductFromPim(data, ctx);
        }
      } else if (typeof mod.SoftDeleteToggle === 'function') {
        await mod.SoftDeleteToggle(id, ctx);
      } else if (typeof mod.Restore === 'function') {
        await mod.Restore(id, ctx);
      } else if (typeof mod.TransitionState === 'function') {
        await mod.TransitionState(id, data, ctx);
      } else if (typeof mod.ExecuteAction === 'function') {
        await mod.ExecuteAction('SyncProductFromPim', data, ctx);
      }
      this.logger.log(`✅ [Trigger Listener] Successfully executed ProductMaster.SyncProductFromPim`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`❌ [Trigger Listener] Error executing ProductMaster.SyncProductFromPim: ${msg}`);
    }
  }
}
