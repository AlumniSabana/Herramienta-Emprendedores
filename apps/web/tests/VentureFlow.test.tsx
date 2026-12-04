import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { scoreVenture, type VentureAnswers } from '@emprendedor/core';
import { FakeAuthService } from '../src/auth/FakeAuthService';
import { FakeVentureResultsService } from '../src/results/FakeVentureResultsService';
import { answerBlock, EMAIL, renderApp, seedVenture, ventureAnswers } from './helpers';

afterEach(() => vi.unstubAllGlobals());

/** Simula POST /api/venture-submissions: comprueba el token, puntúa con la lógica compartida y guarda en el historial. */
function stubApi(auth: FakeAuthService, results: FakeVentureResultsService, mode: 'ok' | 'unauthorized' | 'offline' = 'ok') {
  const calls: { url: string; token: string; body: { ventureName: string; answers: VentureAnswers } }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (mode === 'offline') throw new TypeError('Failed to fetch');
      const token = String((init.headers as Record<string, string>).Authorization).replace('Bearer ', '');
      const body = JSON.parse(String(init.body)) as { ventureName: string; answers: VentureAnswers };
      calls.push({ url, token, body });
      const userId = auth.userIdForToken(token);
      if (mode === 'unauthorized' || !userId) return { ok: false, status: 401 };
      results.add(userId, {
        id: `v${calls.length}`,
        ventureName: body.ventureName,
        ...scoreVenture(body.answers),
        createdAt: new Date().toISOString(),
      });
      return { ok: true, status: 201 };
    }),
  );
  return calls;
}

function setup() {
  const auth = new FakeAuthService({ signedInAs: EMAIL, accounts: [{ email: 'luis@unisabana.edu.co' }] });
  const ventureResults = new FakeVentureResultsService(() => auth.userIdFor(EMAIL));
  return { auth, ventureResults };
}

/** Las 14 primeras dimensiones respondidas en 3; queda la 15 por contestar en pantalla. */
const untilLast = () =>
  Object.fromEntries(Object.entries(ventureAnswers(3)).filter(([id]) => Number(id.split('.')[0]) < 15));

async function finishLast(r: Awaited<ReturnType<typeof renderApp>>, value = 4) {
  await answerBlock(r.user, r.container, value);
  await r.user.click(screen.getByRole('button', { name: /finalizar/i }));
  await screen.findByTestId('stage-summary');
}

describe('diagnóstico de emprendimiento por cuenta', () => {
  it('al finalizar llama a la API con el token, el nombre y las 124 respuestas', async () => {
    const { auth, ventureResults } = setup();
    const calls = stubApi(auth, ventureResults);
    seedVenture({ answers: untilLast(), ventureName: 'Café Sabana' });
    const r = await renderApp('/emprendimiento/test/15', { auth, ventureResults });
    await finishLast(r);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('/api/venture-submissions');
    expect(calls[0]!.token).toBe(`token-${auth.userIdFor(EMAIL)}`);
    expect(Object.keys(calls[0]!.body).sort()).toEqual(['answers', 'ventureName']);
    expect(calls[0]!.body.ventureName).toBe('Café Sabana');
    expect(Object.keys(calls[0]!.body.answers)).toHaveLength(124);
    // 14 dimensiones en 3 y la última en 4: 14 en incubación y 1 en aceleración
    expect(screen.getByTestId('stage-summary')).toHaveTextContent('Incubación14 dimensiones');
    expect(screen.getByTestId('stage-summary')).toHaveTextContent('Aceleración1 dimensión');
  });

  it('al volver al módulo aparece el resultado recién guardado', async () => {
    const { auth, ventureResults } = setup();
    stubApi(auth, ventureResults);
    seedVenture({ answers: untilLast() });
    const r = await renderApp('/emprendimiento/test/15', { auth, ventureResults });
    await finishLast(r);
    await r.user.click(screen.getByRole('link', { name: /volver al diagnóstico de emprendimiento/i }));
    expect(await screen.findByRole('heading', { name: 'Café Sabana' })).toBeInTheDocument();
    expect(screen.getByText('14 en Incubación y 1 en Aceleración')).toBeInTheDocument();
  });

  it('rehacer empieza de cero con el nombre escrito y conserva el resultado anterior en la cuenta', async () => {
    const { auth, ventureResults } = setup();
    const userId = auth.userIdFor(EMAIL)!;
    ventureResults.add(userId, {
      id: 'viejo',
      ventureName: 'Café Sabana',
      dimensions: scoreVenture(ventureAnswers(2)).dimensions,
      createdAt: '2026-11-01T10:00:00.000Z',
    });
    seedVenture({ answers: ventureAnswers(3) }); // respuestas en memoria de un intento anterior
    const r = await renderApp('/emprendimiento', { auth, ventureResults });
    await r.user.click(await screen.findByRole('button', { name: 'Rehacer el diagnóstico' }));
    expect(await screen.findByRole('heading', { level: 1, name: /dimensión 1 de 15/i })).toBeInTheDocument();
    expect(r.container.querySelectorAll('input[type="radio"]:checked')).toHaveLength(0);
    expect(ventureResults.all(userId)).toHaveLength(1);
  });

  it('otra cuenta nunca ve los resultados de la primera', async () => {
    const auth = new FakeAuthService({ signedInAs: 'luis@unisabana.edu.co', accounts: [{ email: EMAIL }] });
    const ventureResults = new FakeVentureResultsService(() => auth.userIdFor('luis@unisabana.edu.co'));
    ventureResults.add(auth.userIdFor(EMAIL)!, {
      id: 'v1',
      ventureName: 'Café Sabana',
      dimensions: scoreVenture(ventureAnswers(3)).dimensions,
      createdAt: '2026-11-20T15:30:00.000Z',
    });
    await renderApp('/emprendimiento', { auth, ventureResults });
    expect(await screen.findByRole('button', { name: 'Empezar el diagnóstico' })).toBeInTheDocument();
    expect(screen.queryByText('Café Sabana')).toBeNull();
  });

  it('con 401 muestra que la sesión venció y conserva las respuestas', async () => {
    const { auth, ventureResults } = setup();
    stubApi(auth, ventureResults, 'unauthorized');
    seedVenture({ answers: untilLast() });
    const r = await renderApp('/emprendimiento/test/15', { auth, ventureResults });
    await finishLast(r);
    expect(await screen.findByRole('status', { name: /guardado/i })).toHaveTextContent(/sesión venció/i);
    expect(screen.getByRole('button', { name: /ingresar de nuevo/i })).toBeInTheDocument();
    const stored = JSON.parse(window.sessionStorage.getItem('diagnostico-emprendimiento-v1')!);
    expect(Object.keys(stored.answers)).toHaveLength(124);
  });

  it('si falla el guardado muestra el resultado con un aviso no bloqueante', async () => {
    const { auth, ventureResults } = setup();
    stubApi(auth, ventureResults, 'offline');
    seedVenture({ answers: untilLast() });
    const r = await renderApp('/emprendimiento/test/15', { auth, ventureResults });
    await finishLast(r);
    expect(await screen.findByRole('status', { name: /guardado/i })).toHaveTextContent(/no pudimos registrar/i);
    expect(screen.getByTestId('stage-summary')).toBeInTheDocument();
  });

  it('cerrar sesión borra del navegador el diagnóstico en curso', async () => {
    seedVenture({ answers: untilLast(), ventureName: 'Café Sabana' });
    const r = await renderApp('/emprendimiento/test/15');
    await r.user.click(screen.getAllByRole('button', { name: 'Cerrar sesión' })[0]!);
    expect(await screen.findByRole('link', { name: 'Crear mi cuenta' })).toBeInTheDocument();
    expect(JSON.parse(window.sessionStorage.getItem('diagnostico-emprendimiento-v1')!)).toMatchObject({
      ventureName: '',
      answers: {},
      result: null,
    });
  });
});
