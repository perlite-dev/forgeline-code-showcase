// Showcase CI Contract Stub — Perlite runtime internals remain private.
import { Injectable } from '@nestjs/common';

@Injectable()
export class EventBusService {
  async publish(_topic: string, _payload: unknown): Promise<void> {}
  async emit(_event: string, _payload: unknown): Promise<void> {}
}
