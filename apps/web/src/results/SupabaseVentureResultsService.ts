import type { SupabaseClient } from '@supabase/supabase-js';
import type { DimensionScore, StoredVentureResult } from '@emprendedor/core';
import type { VentureResultsService } from './VentureResultsService';

/** Lee el último diagnóstico de emprendimiento de la persona; RLS garantiza que solo ve filas suyas. */
export class SupabaseVentureResultsService implements VentureResultsService {
  constructor(private readonly client: SupabaseClient) {}

  async getLatest(): Promise<StoredVentureResult | null> {
    const { data, error } = await this.client
      .from('diagnosticos_emprendimiento')
      .select('id,venture_name,result,created_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return {
      id: data.id as string,
      ventureName: data.venture_name as string,
      dimensions: data.result as DimensionScore[],
      createdAt: data.created_at as string,
    };
  }
}
