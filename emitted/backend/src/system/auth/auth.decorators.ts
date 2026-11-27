// Showcase CI Contract Stub — Perlite runtime internals remain private.
import { SetMetadata } from '@nestjs/common';

const PERLITE_PERMISSION_KEY = 'perlite:permission';

export function RequirePermission(permission: string): MethodDecorator & ClassDecorator {
  return SetMetadata(PERLITE_PERMISSION_KEY, permission);
}
