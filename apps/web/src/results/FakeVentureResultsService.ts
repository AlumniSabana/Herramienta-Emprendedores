import type { StoredVentureResult } from '@emprendedor/core';
import type { VentureResultsService } from './VentureResultsService';

/** Historial en memoria por persona; `currentUserId` dice quién tiene la sesión. */
export class FakeVentureResultsService implements VentureResultsService {
  private readonly byUser = new Map<string, StoredVentureResult[]>();

  constructor(private readonly currentUserId: () => string | undefined = () => undefined) {}

  add(userId: string, result: StoredVentureResult) {
    this.byUser.set(userId, [...(this.byUser.get(userId) ?? []), result]);
  }

  all(userId: string): StoredVentureResult[] {
    return this.byUser.get(userId) ?? [];
  }

  async getLatest(): Promise<StoredVentureResult | null> {
    const id = this.currentUserId();
    const list = id ? this.all(id) : [];
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  }
}
