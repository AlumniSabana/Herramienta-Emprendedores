import { createContext, useContext } from 'react';
import type { StoredVentureResult } from '@emprendedor/core';

export interface VentureResultsService {
  /** Último diagnóstico de emprendimiento guardado de la persona con sesión, o null si nunca lo hizo. */
  getLatest(): Promise<StoredVentureResult | null>;
}

export const VentureResultsContext = createContext<VentureResultsService | null>(null);

export function useVentureResults(): VentureResultsService {
  const v = useContext(VentureResultsContext);
  if (!v) throw new Error('useVentureResults debe usarse dentro de VentureResultsContext.Provider');
  return v;
}
