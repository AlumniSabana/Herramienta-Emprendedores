import { InMemorySubmissionRepository } from './InMemorySubmissionRepository';
import { InMemoryVentureRepository } from './InMemoryVentureRepository';
import { SupabaseSubmissionRepository } from './SupabaseSubmissionRepository';
import { SupabaseVentureRepository } from './SupabaseVentureRepository';
import type { SubmissionRepository } from './SubmissionRepository';
import type { VentureRepository } from './VentureRepository';

export type { SubmissionRepository, VentureRepository };

type Env = Record<string, string | undefined>;

const memory = new InMemorySubmissionRepository();
const ventureMemory = new InMemoryVentureRepository();

function supabaseEnv(env: Env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) throw new Error('Faltan SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY.');
  return { url: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY };
}

/** Elige la implementación según SUBMISSION_REPOSITORY (`supabase` por defecto, o `memory`). */
export function createRepository(env: Env, accessToken: string): SubmissionRepository {
  if (env.SUBMISSION_REPOSITORY === 'memory') return memory;
  const { url, key } = supabaseEnv(env);
  return new SupabaseSubmissionRepository(url, key, accessToken);
}

/** Igual que createRepository, para el diagnóstico de emprendimiento. */
export function createVentureRepository(env: Env, accessToken: string): VentureRepository {
  if (env.SUBMISSION_REPOSITORY === 'memory') return ventureMemory;
  const { url, key } = supabaseEnv(env);
  return new SupabaseVentureRepository(url, key, accessToken);
}
