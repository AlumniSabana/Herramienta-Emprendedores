import type { ProfileId } from '@emprendedor/core';

export interface ProfilePalette {
  /** Fondo pastel suave para pestañas activas y puntos del radar. */
  pastel: string;
  /** Tono saturado medio para el punto indicador. */
  dot: string;
  /** Tono oscuro de alto contraste (>= 4.5:1) para texto y bordes. */
  accent: string;
}

export const PROFILE_COLORS: Record<ProfileId, ProfilePalette> = {
  'realista-gerencial': {
    pastel: '#dbeafe',
    dot: '#60a5fa',
    accent: '#1e40af',
  },
  'realizador-comerciante': {
    pastel: '#d1fae5',
    dot: '#34d399',
    accent: '#166534',
  },
  'artistico-imaginativo': {
    pastel: '#ede9fe',
    dot: '#a78bfa',
    accent: '#5b21b6',
  },
  'movilizador-social': {
    pastel: '#fef3c7',
    dot: '#f59e0b',
    accent: '#92400e',
  },
  'investigativo-creador': {
    pastel: '#fce7f3',
    dot: '#f472b6',
    accent: '#9d174d',
  },
};
