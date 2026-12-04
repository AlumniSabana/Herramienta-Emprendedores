import { createClient } from '@supabase/supabase-js';
import type { VentureSubmission } from '../../../packages/core/src';
import type { VentureRepository } from './VentureRepository';

/**
 * Inserta en `diagnosticos_emprendimiento` con la identidad de la persona (su JWT): la política RLS
 * `with check (user_id = auth.uid())` solo acepta filas propias. No usa clave de servicio.
 */
export class SupabaseVentureRepository implements VentureRepository {
  private readonly client;

  constructor(url: string, publishableKey: string, accessToken: string) {
    this.client = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });
  }

  async save(s: VentureSubmission): Promise<void> {
    const { error } = await this.client.from('diagnosticos_emprendimiento').insert({
      id: s.id,
      user_id: s.userId,
      venture_name: s.ventureName,
      answers: s.answers,
      result: s.dimensions,
      created_at: s.createdAt,
    });
    if (error) throw new Error(error.message);
  }
}
