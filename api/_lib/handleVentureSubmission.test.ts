import { beforeEach, describe, expect, it } from 'vitest';
import { VENTURE_ITEM_IDS } from '../../packages/core/src';
import { FakeTokenVerifier } from './auth/FakeTokenVerifier';
import { handleVentureSubmission } from './handleVentureSubmission';
import { InMemoryVentureRepository } from './repositories/InMemoryVentureRepository';
import type { VentureRepository } from './repositories/VentureRepository';

const verifier = new FakeTokenVerifier({ 'token-ana': 'user-ana' });
const answers = (v: number) => Object.fromEntries(VENTURE_ITEM_IDS.map((id) => [id, v]));
const body = () => ({ ventureName: '  Café Sabana  ', answers: answers(3) });

let repo: InMemoryVentureRepository;
const call = (b: unknown, accessToken: string | undefined = 'token-ana', r: VentureRepository = repo) =>
  handleVentureSubmission(
    { body: b, accessToken },
    { verifier, repositoryFor: () => r, newId: () => 'id-1', now: () => new Date('2026-12-02T10:00:00Z') },
  );

beforeEach(() => {
  repo = new InMemoryVentureRepository();
});

describe('handleVentureSubmission', () => {
  it('201: puntúa con la lógica compartida y guarda con el userId verificado', async () => {
    const res = await call(body());
    expect(res.status).toBe(201);
    const r = res.body as { id: string; ventureName: string; dimensions: { id: string; average: number; stage: string }[]; createdAt: string };
    expect(r).toMatchObject({ id: 'id-1', ventureName: 'Café Sabana', createdAt: '2026-12-02T10:00:00.000Z' });
    expect(r.dimensions).toHaveLength(15);
    expect(r.dimensions.every((d) => d.average === 3 && d.stage === 'incubacion')).toBe(true);
    expect(repo.items).toHaveLength(1);
    expect(repo.items[0]).toMatchObject({ userId: 'user-ana', ventureName: 'Café Sabana' });
    expect(Object.keys(repo.items[0]!.answers)).toHaveLength(124);
  });

  it('ignora puntajes y usuario enviados por el cliente', async () => {
    const res = await call({ ...body(), userId: 'user-otro', dimensions: [{ id: 'x', average: 4, stage: 'aceleracion' }] });
    expect(res.status).toBe(201);
    expect(repo.items[0]!.userId).toBe('user-ana');
    expect(repo.items[0]!.dimensions[0]).toMatchObject({ id: 'modelo-de-negocio', average: 3 });
  });

  it('401: sin token o con token inválido; no guarda nada', async () => {
    for (const token of [undefined, '', 'token-falso']) {
      const res = await handleVentureSubmission({ body: body(), accessToken: token }, { verifier, repositoryFor: () => repo });
      expect(res.status, String(token)).toBe(401);
    }
    expect(repo.items).toHaveLength(0);
  });

  const bad: [string, (b: ReturnType<typeof body>) => unknown, string][] = [
    ['respuesta faltante', (b) => ({ ...b, answers: Object.fromEntries(Object.entries(b.answers).slice(1)) }), 'answers'],
    ['respuesta sobrante', (b) => ({ ...b, answers: { ...b.answers, '16.1': 2 } }), 'answers'],
    ['respuesta fuera de rango', (b) => ({ ...b, answers: { ...b.answers, '1.1': 5 } }), 'answers'],
    ['sin respuestas', (b) => ({ ventureName: b.ventureName }), 'answers'],
    ['sin nombre', (b) => ({ answers: b.answers }), 'ventureName'],
    ['nombre de un carácter', (b) => ({ ...b, ventureName: 'a' }), 'ventureName'],
  ];
  it.each(bad)('400: %s', async (_name, mutate, field) => {
    const res = await call(mutate(body()));
    expect(res.status).toBe(400);
    const fields = (res.body as { fields: Record<string, string> }).fields;
    expect(fields).toHaveProperty(field);
    expect(fields[field]).not.toMatch(/Invalid input|expected/);
    expect(repo.items).toHaveLength(0);
  });

  it('400: cuerpo que no es un objeto', async () => {
    expect((await call('x')).status).toBe(400);
    expect((await call(null)).status).toBe(400);
  });

  it('500: si el repositorio falla', async () => {
    const failing: VentureRepository = { save: async () => Promise.reject(new Error('boom')) };
    const res = await call(body(), 'token-ana', failing);
    expect(res.status).toBe(500);
    expect((res.body as { error: string }).error).toMatch(/no pudimos/i);
  });
});
