// Showcase CI Contract Stub — Perlite runtime internals remain private.
import { AuthenticatedUser } from '../auth/auth.types';

interface TenantProxyOptions {
  tenantId?: string | null;
  user?: AuthenticatedUser;
}

export function createTenantScopedDbProxy<T extends object>(prisma: T, _options?: TenantProxyOptions): T {
  return prisma;
}
