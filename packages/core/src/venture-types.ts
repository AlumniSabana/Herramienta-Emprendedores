import type { Source } from './types';

/** Etapas de desarrollo de una dimensión del emprendimiento, de menor a mayor. */
export const STAGE_IDS = ['preincubacion', 'incubacion', 'aceleracion'] as const;
export type StageId = (typeof STAGE_IDS)[number];

export const VENTURE_NAME_MIN = 2;
export const VENTURE_NAME_MAX = 120;

export interface VentureItem {
  /** "d.n": dimensión d (1-15), afirmación n dentro de la dimensión. */
  id: string;
  text: string;
}

export interface VentureDimension {
  /** Entero 1-15. */
  number: number;
  id: string;
  name: string;
  /** Nombre corto para el radar y las listas. */
  shortName: string;
  /** Párrafos de la descripción de la dimensión. */
  description: string[];
  items: VentureItem[];
  /** Plan de acción sugerido por etapa (un párrafo por elemento). */
  plan: Record<StageId, string[]>;
}

export interface VentureStage {
  id: StageId;
  name: string;
  definition: string;
}

export interface VentureContent {
  intro: string;
  /** Exactamente 4 etiquetas: valores 1 a 4. */
  scaleLabels: [string, string, string, string];
  stages: VentureStage[];
  /** Exactamente 15 dimensiones, 124 afirmaciones en total. */
  dimensions: VentureDimension[];
  sources: Source;
}

/** Claves "1.1" … "15.6"; valores enteros de 1 a 4. */
export type VentureAnswers = Record<string, number>;

export interface DimensionScore {
  id: string;
  /** Promedio de las afirmaciones de la dimensión (1-4), con 2 decimales. */
  average: number;
  stage: StageId;
}

/** Una puntuación por dimensión, en el orden de las dimensiones. */
export interface VentureResult {
  dimensions: DimensionScore[];
}

export interface StoredVentureResult extends VentureResult {
  id: string;
  ventureName: string;
  createdAt: string;
}

export interface VentureSubmission extends VentureResult {
  id: string;
  userId: string;
  ventureName: string;
  answers: VentureAnswers;
  createdAt: string;
}
