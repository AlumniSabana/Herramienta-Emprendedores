import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { venture } from '@emprendedor/core';
import { answerBlock, renderApp, seedVenture, ventureAnswers } from './helpers';

/** Respuestas de las dimensiones anteriores a `n` (para poder entrar a la dimensión n). */
const before = (n: number, v = 3) =>
  Object.fromEntries(Object.entries(ventureAnswers(v)).filter(([id]) => Number(id.split('.')[0]) < n));

describe('VentureBlockPage', () => {
  it('muestra la dimensión 1 con sus 6 afirmaciones y la escala de conocimiento', async () => {
    seedVenture();
    const { container } = await renderApp('/emprendimiento/test/1');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dimensión 1 de 15');
    expect(screen.getByText('Modelo de negocio')).toBeInTheDocument();
    expect(container.querySelectorAll('fieldset')).toHaveLength(6);
    for (const label of venture.scaleLabels) expect(screen.getAllByLabelText(label)).toHaveLength(6);
  });

  it('la dimensión 5 tiene 17 afirmaciones', async () => {
    seedVenture({ answers: before(5) });
    const { container } = await renderApp('/emprendimiento/test/5');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dimensión 5 de 15');
    expect(container.querySelectorAll('fieldset')).toHaveLength(17);
  });

  it('explica la dimensión en un desplegable', async () => {
    seedVenture();
    const { user } = await renderApp('/emprendimiento/test/1');
    await user.click(screen.getByText('¿Qué es esta dimensión?'));
    expect(screen.getByText(/herramienta previa al plan de negocio/i)).toBeVisible();
  });

  it('la barra de progreso sigue la dimensión actual', async () => {
    seedVenture({ answers: before(7) });
    await renderApp('/emprendimiento/test/7');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '15');
  });

  it('no avanza con afirmaciones sin responder y señala las pendientes', async () => {
    seedVenture();
    const { user, container } = await renderApp('/emprendimiento/test/1');
    await user.click(container.querySelector('input[type="radio"][value="3"]')!);
    await user.click(screen.getByRole('button', { name: /siguiente/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Falta responder 5 afirmaciones');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dimensión 1 de 15');
  });

  it('avanza al completar y Anterior conserva las respuestas', async () => {
    seedVenture();
    const { user, container } = await renderApp('/emprendimiento/test/1');
    await answerBlock(user, container, 2);
    await user.click(screen.getByRole('button', { name: /siguiente/i }));
    expect(await screen.findByRole('heading', { level: 1, name: /dimensión 2 de 15/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /anterior/i }));
    expect(await screen.findByRole('heading', { level: 1, name: /dimensión 1 de 15/i })).toBeInTheDocument();
    const checked = container.querySelectorAll('input[type="radio"]:checked');
    expect(checked).toHaveLength(6);
    for (const r of checked) expect((r as HTMLInputElement).value).toBe('2');
  });

  it('la última dimensión muestra Finalizar en lugar de Siguiente', async () => {
    seedVenture({ answers: before(15) });
    await renderApp('/emprendimiento/test/15');
    expect(screen.getByRole('button', { name: /finalizar/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /siguiente/i })).toBeNull();
  });

  it('no deja saltar a una dimensión posterior a la primera incompleta', async () => {
    seedVenture();
    await renderApp('/emprendimiento/test/9');
    expect(await screen.findByRole('heading', { level: 1, name: /dimensión 1 de 15/i })).toBeInTheDocument();
  });

  it('sin nombre del emprendimiento vuelve a la pantalla donde se escribe', async () => {
    seedVenture({ ventureName: '' });
    await renderApp('/emprendimiento/test/1');
    expect(await screen.findByLabelText('Nombre del emprendimiento')).toBeInTheDocument();
  });

  it('en la dimensión 1 sin respuestas ofrece las instrucciones del Excel', async () => {
    seedVenture();
    await renderApp('/emprendimiento/test/1');
    expect(screen.getByRole('button', { name: 'Ver instrucciones' })).toBeInTheDocument();
    expect(screen.getByText(/este cuestionario le ayudará a conocer el grado de desarrollo/i)).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    seedVenture();
    const { container } = await renderApp('/emprendimiento/test/1');
    expect(await axe(container)).toHaveNoViolations();
  });
});
