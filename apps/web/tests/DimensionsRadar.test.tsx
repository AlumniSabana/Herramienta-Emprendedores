import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { scoreVenture, venture, VENTURE_ITEM_IDS } from '@emprendedor/core';
import { DimensionsRadar } from '../src/components/DimensionsRadar';

/** Dimensión 1 en 4 (aceleración), dimensión 2 en 3 (incubación) y el resto en 1 (preincubación). */
const dimensions = scoreVenture(
  Object.fromEntries(VENTURE_ITEM_IDS.map((id) => [id, id.startsWith('1.') ? 4 : id.startsWith('2.') ? 3 : 1])),
).dimensions;

describe('DimensionsRadar', () => {
  it('tiene 15 puntos enfocables con número, nombre, promedio y etapa', () => {
    render(<DimensionsRadar dimensions={dimensions} />);
    expect(screen.getAllByRole('button')).toHaveLength(15);
    expect(screen.getByRole('button', { name: '1. Modelo de negocio: 4.00 de 4, Aceleración' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2. Macroentorno: 3.00 de 4, Incubación' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '15. Innovación: 1.00 de 4, Preincubación' })).toBeInTheDocument();
  });

  it('dibuja el eje radial de 1 a 4 y los números de los 15 ejes', () => {
    render(<DimensionsRadar dimensions={dimensions} />);
    for (const ring of ['2', '3', '4']) expect(screen.getAllByText(ring).length).toBeGreaterThan(0);
    for (let n = 1; n <= venture.dimensions.length; n++) expect(screen.getAllByText(String(n)).length).toBeGreaterThan(0);
  });

  it('muestra la tarjeta con el ratón y con el teclado, y Esc la cierra', async () => {
    const user = userEvent.setup();
    render(<DimensionsRadar dimensions={dimensions} />);
    await user.hover(screen.getByRole('button', { name: /^7\. Marca/ }));
    expect(screen.getByRole('status')).toHaveTextContent('7. Marca');
    expect(screen.getByRole('status')).toHaveTextContent('1.00/4');
    expect(screen.getByRole('status')).toHaveTextContent('Preincubación');
    await user.unhover(screen.getByRole('button', { name: /^7\. Marca/ }));
    expect(screen.queryByRole('status')).toBeNull();

    await user.tab();
    expect(screen.getByRole('status')).toHaveTextContent('1. Modelo de negocio');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('el clic o Enter en un punto llama a onSelect con el id de la dimensión', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<DimensionsRadar dimensions={dimensions} onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: /^3\. Lean Startup/ }));
    expect(onSelect).toHaveBeenLastCalledWith('lean-startup');
    screen.getByRole('button', { name: /^15\. Innovación/ }).focus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith('innovacion');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<DimensionsRadar dimensions={dimensions} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
