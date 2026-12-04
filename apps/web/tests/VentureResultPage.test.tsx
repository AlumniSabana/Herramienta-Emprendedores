import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { venture, VENTURE_ITEM_IDS } from '@emprendedor/core';
import { renderApp, seedVenture, ventureAnswers } from './helpers';

/** Dimensión 1 en 4 (aceleración), dimensión 2 en 3 (incubación), el resto en 1 (preincubación). */
const mixed = () =>
  Object.fromEntries(VENTURE_ITEM_IDS.map((id) => [id, id.startsWith('1.') ? 4 : id.startsWith('2.') ? 3 : 1]));

describe('VentureResultPage', () => {
  it('muestra el nombre del emprendimiento y cuántas dimensiones hay en cada etapa', async () => {
    seedVenture({ answers: mixed() });
    await renderApp('/emprendimiento/resultado');
    expect(screen.getByTestId('venture-name')).toHaveTextContent('Café Sabana');
    const summary = screen.getByTestId('stage-summary');
    expect(within(summary).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      expect.stringContaining('Preincubación13 dimensiones'),
      expect.stringContaining('Incubación1 dimensión'),
      expect.stringContaining('Aceleración1 dimensión'),
    ]);
  });

  it.each([
    [1, 'Preincubación', '15 dimensiones'],
    [3, 'Incubación', '15 dimensiones'],
    [4, 'Aceleración', '15 dimensiones'],
  ])('con todo en %i las 15 dimensiones quedan en %s', async (value, stage, count) => {
    seedVenture({ answers: ventureAnswers(value) });
    await renderApp('/emprendimiento/resultado');
    expect(screen.getByTestId('stage-summary')).toHaveTextContent(`${stage}${count}`);
  });

  it('el radar tiene 15 puntos y la tabla equivalente lista las 15 dimensiones con su promedio y etapa', async () => {
    seedVenture({ answers: mixed() });
    await renderApp('/emprendimiento/resultado');
    expect(screen.getAllByRole('button', { name: /de 4, / })).toHaveLength(15);
    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(15);
    expect(rows[0]).toHaveTextContent('Modelo de negocio4.00/4Aceleración');
    expect(rows[1]).toHaveTextContent('Macroentorno3.00/4Incubación');
    expect(rows[14]).toHaveTextContent('Innovación1.00/4Preincubación');
  });

  it('cada dimensión trae su descripción y el plan de acción de la etapa en que está', async () => {
    seedVenture({ answers: mixed() });
    const { user } = await renderApp('/emprendimiento/resultado');
    const first = venture.dimensions[0]!;
    const card = document.getElementById('dimension-modelo-de-negocio')!;
    await user.click(card.querySelector('summary')!);
    expect(card).toHaveTextContent(first.description[0]!.slice(0, 40));
    // aceleración → su plan; el de preincubación queda solo en "otras etapas"
    expect(within(card).getByText(first.plan.aceleracion[0]!)).toBeInTheDocument();
    expect(card).toHaveTextContent('Plan de acción para tu etapa');

    const third = venture.dimensions[2]!; // preincubación
    const card3 = document.getElementById('dimension-lean-startup')!;
    await user.click(card3.querySelector('summary')!);
    expect(within(card3).getAllByText(third.plan.preincubacion[0]!).length).toBeGreaterThan(0);
  });

  it('al elegir un punto del radar se abre la ficha de esa dimensión', async () => {
    seedVenture({ answers: mixed() });
    const { user } = await renderApp('/emprendimiento/resultado');
    expect(document.getElementById('dimension-marca')).not.toHaveAttribute('open');
    await user.click(screen.getByRole('button', { name: /^7\. Marca/ }));
    expect(document.getElementById('dimension-marca')).toHaveAttribute('open');
  });

  it('muestra las fuentes del Excel', async () => {
    seedVenture({ answers: ventureAnswers(3) });
    await renderApp('/emprendimiento/resultado');
    const section = screen.getByRole('region', { name: 'Fuentes' });
    expect(section).toHaveTextContent('CEIS - Centro de Emprendimiento e Innovación Sabana');
    expect(section).toHaveTextContent(venture.sources.version);
    expect(within(section).getAllByRole('listitem')).toHaveLength(3);
  });

  it('avisa sin bloquear si no se pudo guardar', async () => {
    seedVenture({ answers: ventureAnswers(3), saveStatus: 'failed' });
    await renderApp('/emprendimiento/resultado');
    expect(screen.getByRole('status', { name: /guardado/i })).toHaveTextContent(/no pudimos registrar/i);
    expect(screen.getByTestId('stage-summary')).toBeInTheDocument();
  });

  it('con la sesión vencida ofrece ingresar de nuevo y conserva las respuestas', async () => {
    seedVenture({ answers: ventureAnswers(3), saveStatus: 'unauthorized' });
    await renderApp('/emprendimiento/resultado');
    expect(screen.getByRole('status', { name: /guardado/i })).toHaveTextContent(/sesión venció/i);
  });

  it('"Repetir el diagnóstico" empieza de cero en la dimensión 1 y conserva el nombre', async () => {
    seedVenture({ answers: ventureAnswers(3) });
    const { user, container } = await renderApp('/emprendimiento/resultado');
    await user.click(screen.getByRole('button', { name: 'Repetir el diagnóstico' }));
    expect(await screen.findByRole('heading', { level: 1, name: /dimensión 1 de 15/i })).toBeInTheDocument();
    expect(container.querySelectorAll('input[type="radio"]:checked')).toHaveLength(0);
    expect(JSON.parse(window.sessionStorage.getItem('diagnostico-emprendimiento-v1')!)).toMatchObject({
      ventureName: 'Café Sabana',
      answers: {},
      result: null,
    });
  });

  it('sin resultado en memoria vuelve a la pantalla del módulo', async () => {
    seedVenture({ answers: {} });
    await renderApp('/emprendimiento/resultado');
    expect(await screen.findByRole('heading', { level: 1, name: 'Diagnóstico de emprendimiento' })).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    seedVenture({ answers: mixed() });
    const { container } = await renderApp('/emprendimiento/resultado');
    expect(await axe(container)).toHaveNoViolations();
  });
});
