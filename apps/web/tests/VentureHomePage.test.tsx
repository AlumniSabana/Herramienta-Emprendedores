import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { scoreVenture } from '@emprendedor/core';
import { FakeAuthService } from '../src/auth/FakeAuthService';
import { FakeVentureResultsService } from '../src/results/FakeVentureResultsService';
import { EMAIL, renderApp, ventureAnswers } from './helpers';

function setup(withResult: boolean) {
  const auth = new FakeAuthService({ signedInAs: EMAIL });
  const userId = auth.userIdFor(EMAIL)!;
  const ventureResults = new FakeVentureResultsService(() => userId);
  if (withResult)
    ventureResults.add(userId, {
      id: 'v1',
      ventureName: 'Café Sabana',
      dimensions: scoreVenture(ventureAnswers(3)).dimensions,
      createdAt: '2026-11-20T15:30:00.000Z',
    });
  return { auth, ventureResults };
}

describe('VentureHomePage', () => {
  it('explica qué se evalúa: 15 dimensiones, 124 afirmaciones y las tres etapas', async () => {
    await renderApp('/emprendimiento', setup(false));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Diagnóstico de emprendimiento');
    expect(await screen.findByText(/hola, ana/i)).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(main).toHaveTextContent(/15 dimensiones/i);
    expect(main).toHaveTextContent(/124 afirmaciones/i);
    for (const stage of ['Preincubación', 'Incubación', 'Aceleración']) expect(main).toHaveTextContent(stage);
  });

  it('sin resultado guardado ofrece empezar y pide el nombre del emprendimiento', async () => {
    const r = await renderApp('/emprendimiento', setup(false));
    const field = await screen.findByLabelText('Nombre del emprendimiento');
    expect(screen.queryByText('Tu último resultado', { exact: false })).toBeNull();

    await r.user.click(screen.getByRole('button', { name: 'Empezar el diagnóstico' }));
    expect(field).toHaveAccessibleDescription(/al menos 2 caracteres/i);
    expect(screen.queryByRole('heading', { name: /dimensión 1 de 15/i })).toBeNull();
  });

  it('con un nombre válido empieza en la dimensión 1 y conserva el nombre', async () => {
    const r = await renderApp('/emprendimiento', setup(false));
    await r.user.type(await screen.findByLabelText('Nombre del emprendimiento'), '  Mi Empresa ');
    await r.user.click(screen.getByRole('button', { name: 'Empezar el diagnóstico' }));
    expect(await screen.findByRole('heading', { name: /dimensión 1 de 15/i })).toBeInTheDocument();
    expect(JSON.parse(window.sessionStorage.getItem('diagnostico-emprendimiento-v1')!)).toMatchObject({
      ventureName: 'Mi Empresa',
      answers: {},
    });
  });

  it('con resultado guardado muestra el último (nombre, fecha, etapas) y permite verlo o rehacerlo', async () => {
    await renderApp('/emprendimiento', setup(true));
    expect(await screen.findByRole('heading', { name: 'Café Sabana' })).toBeInTheDocument();
    expect(screen.getByText(/noviembre de 2026/i)).toBeInTheDocument();
    expect(screen.getByText('15 en Incubación')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver mi resultado' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rehacer el diagnóstico' })).toBeInTheDocument();
    // El nombre guardado viene escrito para rehacer.
    expect(screen.getByLabelText('Nombre del emprendimiento')).toHaveValue('Café Sabana');
  });

  it('"Ver mi resultado" abre el radar y el detalle a partir del resultado guardado', async () => {
    const r = await renderApp('/emprendimiento', setup(true));
    await r.user.click(await screen.findByRole('button', { name: 'Ver mi resultado' }));
    expect(await screen.findByRole('heading', { name: 'Resultado de tu emprendimiento' })).toBeInTheDocument();
    expect(screen.getByTestId('venture-name')).toHaveTextContent('Café Sabana');
    expect(screen.getAllByRole('button', { name: /de 4, / })).toHaveLength(15);
  });

  it('sin sesión lleva al ingreso', async () => {
    await renderApp('/emprendimiento', { signedInAs: null });
    expect(await screen.findByRole('heading', { name: 'Ingresa a tu cuenta' })).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = await renderApp('/emprendimiento', setup(true));
    await screen.findByRole('heading', { name: 'Café Sabana' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
