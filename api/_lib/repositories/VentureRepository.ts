import type { VentureSubmission } from '../../../packages/core/src';

/** Punto único de persistencia del diagnóstico de emprendimiento (igual que SubmissionRepository). */
export interface VentureRepository {
  save(submission: VentureSubmission): Promise<void>;
}
