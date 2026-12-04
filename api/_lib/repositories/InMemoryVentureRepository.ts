import type { VentureSubmission } from '../../../packages/core/src';
import type { VentureRepository } from './VentureRepository';

export class InMemoryVentureRepository implements VentureRepository {
  readonly items: VentureSubmission[] = [];

  async save(submission: VentureSubmission): Promise<void> {
    this.items.push(submission);
  }
}
