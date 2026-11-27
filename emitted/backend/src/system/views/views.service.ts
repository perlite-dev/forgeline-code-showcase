// Showcase CI Contract Stub — Perlite runtime internals remain private.
import { Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../auth/auth.types';

interface ViewQueryOptions {
  tenantId?: string | null;
  limit?: number;
  cursor?: string;
  filters?: Record<string, string>;
  user?: AuthenticatedUser;
}

@Injectable()
export class ViewsService {
  hasView(_viewName: string): boolean {
    return false;
  }

  async queryView(_viewName: string, _options: ViewQueryOptions): Promise<unknown[]> {
    return [];
  }

  async notifyEntityMutated(_entityName: string): Promise<void> {}
}
