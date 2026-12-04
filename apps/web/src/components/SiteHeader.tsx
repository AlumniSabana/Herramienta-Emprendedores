import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { useDiagnostic } from '../state/DiagnosticContext';
import { useVenture } from '../state/VentureContext';
import { buttonClass } from './ui';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
    isActive
      ? 'border-navy/30 bg-navy-soft/60 text-navy'
      : 'border-line bg-card text-ink hover:bg-page'
  }`;

export function SiteHeader() {
  const { session, profile, signOut } = useAuth();
  const { clearAll } = useDiagnostic();
  const { clearAll: clearVenture } = useVenture();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);

  function closeMenu() {
    if (asideRef.current?.contains(document.activeElement)) {
      (document.activeElement as HTMLElement).blur();
    }
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function logout() {
    closeMenu();
    await signOut();
    clearAll();
    clearVenture();
    navigate('/');
  }

  const displayName = profile?.name?.trim() || session?.email || '';
  const initial = displayName ? displayName.charAt(0).toUpperCase() : '';

  return (
    <header className="sticky top-0 z-50 bg-navy text-white">
      <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label={open ? 'Cerrar menú' : 'Menú'}
            aria-expanded={open}
            aria-controls="menu-lateral"
            onClick={() => (open ? closeMenu() : setOpen(true))}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>

          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img
              src="/assets/logo-talenthub-blanco.png"
              alt="TalentHub UniSabana"
              className="h-9 w-auto shrink-0 object-contain"
            />
            <span className="h-8 w-px shrink-0 bg-white/30" aria-hidden="true" />
            <span className="display truncate text-lg !text-white sm:text-xl">Diagnóstico emprendedor</span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {session ? (
            <>
              <span
                title={displayName}
                className="max-w-56 truncate text-sm font-medium text-white/90 max-sm:hidden"
              >
                {session.email}
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 max-sm:hidden"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link
                to="/ingresar"
                className="hidden rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20 sm:inline-flex"
              >
                Ingresar
              </Link>
              <Link to="/registro" className={buttonClass('onDark', 'max-sm:hidden')}>
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 z-30 bg-ink/40 transition-opacity"
          aria-hidden="true"
          onClick={closeMenu}
        />
      )}

      <aside
        ref={asideRef}
        id="menu-lateral"
        aria-label="Menú lateral"
        aria-hidden={!open}
        inert={!open}
        className={`fixed top-16 bottom-0 left-0 z-40 flex w-72 max-w-[80vw] flex-col border-r border-line bg-card text-ink shadow-xl transition-all duration-300 ease-in-out ${
          open ? 'visible translate-x-0' : 'pointer-events-none invisible -translate-x-full'
        }`}
      >
        <nav aria-label="Menú principal" className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
          <div>
            {session && (
              <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
                <div
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-page font-display text-lg italic text-navy"
                >
                  {initial}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy">{displayName}</p>
                  <p className="truncate text-xs text-muted uppercase">{session.email}</p>
                </div>
              </div>
            )}

            <ul className="space-y-2">
              <li>
                <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 10.5L12 3l9 7.5" />
                    <path d="M5 9.5V20h14V9.5" />
                  </svg>
                  Inicio
                </NavLink>
              </li>
              <li>
                <NavLink to="/diagnostico" onClick={closeMenu} className={navLinkClass}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                    <path d="M9 12h6M9 16h4" />
                  </svg>
                  Test Diagnóstico
                </NavLink>
              </li>
              <li>
                <NavLink to="/emprendimiento" onClick={closeMenu} className={navLinkClass}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20V10" />
                    <path d="M10 20V4" />
                    <path d="M16 20v-8" />
                    <path d="M22 20H2" />
                  </svg>
                  Diagnóstico de emprendimiento
                </NavLink>
              </li>
              {session && (
                <li>
                  <NavLink to="/cuenta" onClick={closeMenu} className={navLinkClass}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
                    </svg>
                    Mi cuenta
                  </NavLink>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-2 border-t border-line pt-4">
            <div className="sm:hidden">
              <ul className="flex flex-col gap-2">
                {session ? (
                  <li>
                    <button type="button" onClick={logout} className={buttonClass('secondary', 'w-full')}>
                      Cerrar sesión
                    </button>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link to="/ingresar" onClick={closeMenu} className={buttonClass('secondary', 'w-full')}>
                        Ingresar
                      </Link>
                    </li>
                    <li>
                      <Link to="/registro" onClick={closeMenu} className={buttonClass('primary', 'w-full')}>
                        Crear cuenta
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <NavLink
              to="/informacion"
              onClick={closeMenu}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-navy/30 bg-navy-soft/60 text-navy'
                    : 'border-line bg-card text-muted hover:bg-page hover:text-navy'
                }`
              }
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              Información
            </NavLink>
          </div>
        </nav>
      </aside>
    </header>
  );
}
