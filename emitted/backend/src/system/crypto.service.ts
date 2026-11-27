// Showcase CI Contract Stub — Perlite runtime internals remain private.
import { Injectable } from '@nestjs/common';

@Injectable()
export class CryptoService {
  async encrypt(value: string): Promise<string> {
    return value;
  }

  async decrypt(value: string): Promise<string> {
    return value;
  }

  computeBlindIndex(_value: unknown, _context: string): string | null {
    return null;
  }
}
