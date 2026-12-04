import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { renderApp } from './helpers';

describe('SiteHeader', () => {
  it('muestra el logo blanco de TalentHub enlazado al inicio y sin texto duplicado', async () => {
    await renderApp('/', { signedInAs: null });
    const banner = screen.getByRole('banner');
    const homeLink = within(banner).getByRole('link', { name: /TalentHub UniSabana.*Diagnóstico emprendedor/i });
    expect(homeLink).toHaveAttribute('href', '/');
    const logo = within(homeLink).getByRole('img', { name: 'TalentHub UniSabana' });
    expect(logo).toHaveAttribute('src', '/assets/logo-talenthub-blanco.png');
    expect(within(homeLink).queryByText(/^TalentHub$/i)).toBeNull();
  });

  it('abre y cierra la barra lateral deslizante con Inicio y Test Diagnóstico', async () => {
    const { user, container } = await renderApp('/', { signedInAs: null });

    const menuButton = screen.getByRole('button', { name: 'Menú' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Inicio' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Test Diagnóstico' })).toBeNull();

    await user.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(menuButton).toHaveAccessibleName('Cerrar menú');

    const sidebar = screen.getByRole('complementary', { name: 'Menú lateral' });
    expect(within(sidebar).getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/');
    expect(within(sidebar).getByRole('link', { name: 'Test Diagnóstico' })).toHaveAttribute('href', '/diagnostico');
    expect(within(sidebar).queryByRole('img')).toBeNull();

    expect(await axe(container)).toHaveNoViolations();

    await user.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton).toHaveAccessibleName('Menú');
  });

  it('muestra el perfil con inicial y correo en la barra lateral cuando hay sesión', async () => {
    const { user, container } = await renderApp('/');
    const banner = screen.getByRole('banner');
    expect(banner).toHaveTextContent('ana@unisabana.edu.co');

    await user.click(screen.getByRole('button', { name: 'Menú' }));
    const sidebar = screen.getByRole('complementary', { name: 'Menú lateral' });
    expect(sidebar).toHaveTextContent('A');
    expect(sidebar).toHaveTextContent('Ana');
    expect(sidebar).toHaveTextContent('ana@unisabana.edu.co');
    expect(within(sidebar).getByRole('link', { name: 'Mi cuenta' })).toHaveAttribute('href', '/cuenta');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('navega a /informacion desde el enlace inferior de la barra lateral', async () => {
    const { user, container } = await renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Menú' }));
    const sidebar = screen.getByRole('complementary', { name: 'Menú lateral' });
    const infoLink = within(sidebar).getByRole('link', { name: 'Información' });
    expect(infoLink).toHaveAttribute('href', '/informacion');

    await user.click(infoLink);
    expect(await screen.findByRole('heading', { level: 1, name: 'Diagnóstico de perfil emprendedor' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('la barra lateral incluye el botón del Diagnóstico de emprendimiento y navega al módulo', async () => {
    const { user } = await renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Menú' }));
    const sidebar = screen.getByRole('complementary', { name: 'Menú lateral' });
    // El botón del primer módulo sigue donde estaba y el nuevo va a continuación.
    expect(within(sidebar).getByRole('link', { name: 'Test Diagnóstico' })).toHaveAttribute('href', '/diagnostico');
    const link = within(sidebar).getByRole('link', { name: 'Diagnóstico de emprendimiento' });
    expect(link).toHaveAttribute('href', '/emprendimiento');

    await user.click(link);
    expect(await screen.findByRole('heading', { level: 1, name: 'Diagnóstico de emprendimiento' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menú' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('también se ve sin sesión (lleva al ingreso al abrirlo)', async () => {
    const { user } = await renderApp('/', { signedInAs: null });
    await user.click(screen.getByRole('button', { name: 'Menú' }));
    const sidebar = screen.getByRole('complementary', { name: 'Menú lateral' });
    await user.click(within(sidebar).getByRole('link', { name: 'Diagnóstico de emprendimiento' }));
    expect(await screen.findByRole('heading', { name: 'Ingresa a tu cuenta' })).toBeInTheDocument();
  });

  it('cierra la barra lateral al presionar Escape', async () => {
    const { user } = await renderApp('/');
    const menuButton = screen.getByRole('button', { name: 'Menú' });
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });
});
