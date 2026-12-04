import { z } from 'zod';
import ventureJson from '../content/venture.json';
import {
  STAGE_IDS,
  VENTURE_NAME_MAX,
  VENTURE_NAME_MIN,
  type StageId,
  type VentureAnswers,
  type VentureContent,
  type VentureResult,
} from './venture-types';

const text = z.string().trim().min(1);
const stageId = z.enum(STAGE_IDS);
const paragraphs = z.array(text).min(1);

const ventureContentSchema = z
  .object({
    intro: text,
    scaleLabels: z.tuple([text, text, text, text]),
    stages: z.array(z.object({ id: stageId, name: text, definition: text })).length(3),
    dimensions: z
      .array(
        z.object({
          number: z.number().int().min(1).max(15),
          id: text,
          name: text,
          shortName: text,
          description: paragraphs,
          items: z.array(z.object({ id: z.string().regex(/^\d+\.\d+$/), text })).min(1),
          plan: z.object({ preincubacion: paragraphs, incubacion: paragraphs, aceleracion: paragraphs }),
        }),
      )
      .length(15),
    sources: z.object({ authorship: text, version: text, references: z.array(text).length(3) }),
  })
  .superRefine((v, ctx) => {
    v.dimensions.forEach((d, i) => {
      if (d.number !== i + 1) ctx.addIssue({ code: 'custom', message: `La dimensión ${i + 1} debe llevar el número ${i + 1}.` });
      d.items.forEach((item, j) => {
        if (item.id !== `${d.number}.${j + 1}`)
          ctx.addIssue({ code: 'custom', message: `La afirmación ${j + 1} de la dimensión ${d.number} debe llamarse "${d.number}.${j + 1}".` });
      });
    });
    if (new Set(v.dimensions.map((d) => d.id)).size !== v.dimensions.length)
      ctx.addIssue({ code: 'custom', message: 'Los ids de dimensión deben ser únicos.' });
    if (v.stages.map((s) => s.id).join() !== STAGE_IDS.join())
      ctx.addIssue({ code: 'custom', message: 'Las etapas deben ir en orden: preincubación, incubación, aceleración.' });
  });

// Se valida al cargar: un JSON mal editado falla al arrancar, no en medio de un diagnóstico.
export const venture = ventureContentSchema.parse(ventureJson) as VentureContent;

/** Los 124 ids de afirmación: "1.1" … "15.6". */
export const VENTURE_ITEM_IDS: readonly string[] = venture.dimensions.flatMap((d) => d.items.map((i) => i.id));

export const ventureStageById = (id: StageId) => venture.stages.find((s) => s.id === id)!;
export const ventureDimensionById = (id: string) => venture.dimensions.find((d) => d.id === id);

/**
 * Etapa según el promedio de la dimensión, con aritmética entera (sin errores de punto flotante):
 * promedio < 2,6 → preincubación; de 2,6 a menos de 3,5 → incubación; 3,5 o más → aceleración.
 * Equivale a los umbrales del Excel del CEIS para todos los promedios alcanzables con 4 a 17 afirmaciones.
 */
export function stageFor(sum: number, count: number): StageId {
  if (5 * sum < 13 * count) return 'preincubacion';
  if (2 * sum >= 7 * count) return 'aceleracion';
  return 'incubacion';
}

/** Promedio y etapa de cada dimensión. Asume respuestas ya validadas (124 claves, enteros 1-4). */
export function scoreVenture(answers: VentureAnswers): VentureResult {
  return {
    dimensions: venture.dimensions.map((d) => {
      const sum = d.items.reduce((s, i) => s + (answers[i.id] ?? 0), 0);
      return { id: d.id, average: Math.round((sum / d.items.length) * 100) / 100, stage: stageFor(sum, d.items.length) };
    }),
  };
}

export const isVentureComplete = (answers: VentureAnswers) => VENTURE_ITEM_IDS.every((id) => answers[id] !== undefined);

const ANSWER_MSG = 'Cada respuesta debe ser un entero de 1 a 4.';

/** Exactamente las 124 claves "d.n" con enteros de 1 a 4; cualquier otra cosa da un mensaje en español. */
export const ventureAnswersSchema = z.preprocess(
  (v) => (typeof v === 'object' && v !== null && !Array.isArray(v) ? v : {}),
  z
    .record(z.string(), z.number({ error: ANSWER_MSG }).int(ANSWER_MSG).min(1, ANSWER_MSG).max(4, ANSWER_MSG))
    .refine(
      (a) => {
        const keys = Object.keys(a);
        return keys.length === VENTURE_ITEM_IDS.length && VENTURE_ITEM_IDS.every((id) => id in a);
      },
      { message: `Se requieren exactamente las ${VENTURE_ITEM_IDS.length} respuestas del diagnóstico.` },
    ),
);

export const ventureNameSchema = z
  .string({ error: 'Escribe el nombre de tu emprendimiento.' })
  .trim()
  .min(VENTURE_NAME_MIN, `El nombre del emprendimiento debe tener al menos ${VENTURE_NAME_MIN} caracteres.`)
  .max(VENTURE_NAME_MAX, `El nombre del emprendimiento no puede pasar de ${VENTURE_NAME_MAX} caracteres.`);

/** Cuerpo de POST /api/venture-submissions: nombre del emprendimiento y respuestas; todo lo demás se descarta. */
export const ventureRequestSchema = z.object({ ventureName: ventureNameSchema, answers: ventureAnswersSchema });
