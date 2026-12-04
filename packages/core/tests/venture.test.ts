import { describe, expect, it } from 'vitest';
import {
  STAGE_IDS,
  VENTURE_ITEM_IDS,
  isVentureComplete,
  scoreVenture,
  stageFor,
  venture,
  ventureAnswersSchema,
  ventureRequestSchema,
  type VentureAnswers,
} from '../src/index';

const uniform = (v: number): VentureAnswers => Object.fromEntries(VENTURE_ITEM_IDS.map((id) => [id, v]));

/** Todas las afirmaciones de la dimensión `n` valen `inDim`; el resto, `rest`. */
const dimension = (n: number, inDim: number, rest = 1): VentureAnswers =>
  Object.fromEntries(VENTURE_ITEM_IDS.map((id) => [id, id.startsWith(`${n}.`) ? inDim : rest]));

describe('contenido del diagnóstico de emprendimiento', () => {
  it('15 dimensiones con 124 afirmaciones y los conteos del Excel', () => {
    expect(venture.dimensions).toHaveLength(15);
    expect(venture.dimensions.map((d) => d.items.length)).toEqual([6, 6, 6, 4, 17, 14, 7, 6, 13, 7, 6, 12, 8, 6, 6]);
    expect(VENTURE_ITEM_IDS).toHaveLength(124);
    expect(new Set(VENTURE_ITEM_IDS).size).toBe(124);
  });

  it('cada dimensión trae descripción y plan de acción para las tres etapas', () => {
    for (const d of venture.dimensions) {
      expect(d.description.length, d.id).toBeGreaterThan(0);
      for (const stage of STAGE_IDS) expect(d.plan[stage].length, `${d.id}/${stage}`).toBeGreaterThan(0);
    }
  });

  it('escala de 4 etiquetas, 3 etapas en orden y 3 referencias', () => {
    expect(venture.scaleLabels).toEqual(['Desconocimiento', 'Conocimiento básico', 'Conocimiento intermedio', 'Experto']);
    expect(venture.stages.map((s) => s.id)).toEqual([...STAGE_IDS]);
    expect(venture.sources.references).toHaveLength(3);
    expect(venture.sources.version).toContain('2019');
  });
});

describe('stageFor (umbrales del Excel con aritmética entera)', () => {
  it.each([
    // [suma, afirmaciones, etapa]: 2,5 → preincubación; 2,6 → incubación; 3,49 → incubación; 3,5 → aceleración
    [15, 6, 'preincubacion'], // 2,5
    [16, 6, 'incubacion'], // 2,67
    [44, 17, 'preincubacion'], // 2,588 (el Excel usa ≤ 2,59)
    [45, 17, 'incubacion'], // 2,647
    [41, 12, 'incubacion'], // 3,417
    [42, 12, 'aceleracion'], // 3,5 exacto
    [49, 14, 'aceleracion'], // 3,5 exacto
    [48, 14, 'incubacion'], // 3,43
  ] as const)('suma %i de %i afirmaciones → %s', (sum, count, stage) => {
    expect(stageFor(sum, count)).toBe(stage);
  });

  it('el mínimo es preincubación y el máximo aceleración, para todos los tamaños de dimensión', () => {
    for (const d of venture.dimensions) {
      expect(stageFor(d.items.length, d.items.length)).toBe('preincubacion');
      expect(stageFor(4 * d.items.length, d.items.length)).toBe('aceleracion');
    }
  });
});

describe('scoreVenture', () => {
  it('todo en 1 → promedio 1 y preincubación en las 15 dimensiones', () => {
    const r = scoreVenture(uniform(1));
    expect(r.dimensions).toHaveLength(15);
    for (const d of r.dimensions) expect(d).toMatchObject({ average: 1, stage: 'preincubacion' });
  });

  it('todo en 4 → promedio 4 y aceleración', () => {
    for (const d of scoreVenture(uniform(4)).dimensions) expect(d).toMatchObject({ average: 4, stage: 'aceleracion' });
  });

  it('todo en 3 → incubación; el orden es el de las dimensiones', () => {
    const r = scoreVenture(uniform(3));
    expect(r.dimensions.map((d) => d.id)).toEqual(venture.dimensions.map((d) => d.id));
    for (const d of r.dimensions) expect(d).toMatchObject({ average: 3, stage: 'incubacion' });
  });

  it('cada dimensión se promedia sola', () => {
    const r = scoreVenture(dimension(5, 4, 1)); // dimensión 5 (17 afirmaciones) en 4, el resto en 1
    expect(r.dimensions[4]).toMatchObject({ id: 'planeacion-estrategica-marketing', average: 4, stage: 'aceleracion' });
    expect(r.dimensions.filter((_, i) => i !== 4).every((d) => d.average === 1)).toBe(true);
  });

  it('promedio mixto con dos decimales', () => {
    const answers = { ...uniform(1) };
    // dimensión 1: 6 afirmaciones con 4,4,4,3,3,3 → 21/6 = 3,5 → aceleración
    ['1.1', '1.2', '1.3'].forEach((id) => (answers[id] = 4));
    ['1.4', '1.5', '1.6'].forEach((id) => (answers[id] = 3));
    expect(scoreVenture(answers).dimensions[0]).toEqual({ id: 'modelo-de-negocio', average: 3.5, stage: 'aceleracion' });
    // dimensión 2: 6 afirmaciones con 4,3,3,3,3,3 → 19/6 = 3,17 (redondeo a 2 decimales) → incubación
    const b = { ...uniform(1), '2.1': 4, '2.2': 3, '2.3': 3, '2.4': 3, '2.5': 3, '2.6': 3 };
    expect(scoreVenture(b).dimensions[1]).toMatchObject({ average: 3.17, stage: 'incubacion' });
  });

  it('es determinista y los promedios quedan entre 1 y 4 (1.000 combinaciones con semilla fija)', () => {
    let seed = 987;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    for (let i = 0; i < 1000; i++) {
      const a: VentureAnswers = Object.fromEntries(VENTURE_ITEM_IDS.map((id) => [id, 1 + Math.floor(rnd() * 4)]));
      const r = scoreVenture(a);
      expect(scoreVenture(a)).toEqual(r);
      for (const d of r.dimensions) {
        expect(d.average).toBeGreaterThanOrEqual(1);
        expect(d.average).toBeLessThanOrEqual(4);
        expect(STAGE_IDS).toContain(d.stage);
      }
    }
  });

  it('isVentureComplete exige las 124 respuestas', () => {
    expect(isVentureComplete(uniform(2))).toBe(true);
    const a = uniform(2);
    delete a['15.6'];
    expect(isVentureComplete(a)).toBe(false);
  });
});

describe('validación del envío', () => {
  const ok = { ventureName: '  Mi Empresa  ', answers: uniform(3) };

  it('acepta nombre y 124 respuestas, y recorta el nombre', () => {
    const r = ventureRequestSchema.safeParse(ok);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.ventureName).toBe('Mi Empresa');
  });

  it('descarta campos extra (puntajes, usuario)', () => {
    const r = ventureRequestSchema.safeParse({ ...ok, userId: 'otro', dimensions: [] });
    expect(r.success && Object.keys(r.data).sort()).toEqual(['answers', 'ventureName']);
  });

  it.each([
    ['faltante', (a: VentureAnswers) => Object.fromEntries(Object.entries(a).slice(1))],
    ['sobrante', (a: VentureAnswers) => ({ ...a, '16.1': 2 })],
    ['fuera de rango', (a: VentureAnswers) => ({ ...a, '1.1': 5 })],
    ['no entera', (a: VentureAnswers) => ({ ...a, '1.1': 2.5 })],
    ['texto', (a: VentureAnswers) => ({ ...a, '1.1': 'x' })],
  ])('rechaza una respuesta %s con un mensaje en español', (_n, mutate) => {
    const r = ventureAnswersSchema.safeParse(mutate(uniform(3)));
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0]!.message).toMatch(/respuesta/i);
  });

  it('rechaza un nombre vacío, de un carácter o de más de 120', () => {
    for (const ventureName of ['', ' ', 'a', 'x'.repeat(121)])
      expect(ventureRequestSchema.safeParse({ ...ok, ventureName }).success, ventureName).toBe(false);
    expect(ventureRequestSchema.safeParse({ ...ok, ventureName: 'x'.repeat(120) }).success).toBe(true);
    expect(ventureRequestSchema.safeParse({ answers: ok.answers }).success).toBe(false);
  });
});
