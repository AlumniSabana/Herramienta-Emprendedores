import type { StageId } from '@emprendedor/core';

export interface StagePalette {
  /** Fondo pastel suave para etiquetas y puntos del radar. */
  pastel: string;
  /** Tono saturado medio para el punto indicador. */
  dot: string;
  /** Tono oscuro de alto contraste (>= 4.5:1 sobre blanco y sobre el pastel) para texto y bordes. */
  accent: string;
}

export const STAGE_COLORS: Record<StageId, StagePalette> = {
  preincubacion: { pastel: '#fef3c7', dot: '#f59e0b', accent: '#92400e' },
  incubacion: { pastel: '#dbeafe', dot: '#60a5fa', accent: '#1e40af' },
  aceleracion: { pastel: '#d1fae5', dot: '#34d399', accent: '#166534' },
};
