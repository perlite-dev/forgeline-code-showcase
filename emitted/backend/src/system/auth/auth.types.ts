// Showcase CI Contract Stub — Perlite runtime internals remain private.
export interface AuthenticatedUser {
  id?: string;
  sub?: string;
  email?: string;
  tenantId?: string | null;
  roles?: string[];
  permissions?: string[];
  [key: string]: unknown;
}

export interface AuthenticatedRequest {
  user?: AuthenticatedUser;
  headers?: Record<string, string | string[] | undefined>;
  [key: string]: unknown;
}
