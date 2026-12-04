import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { STAGE_IDS, isVentureComplete, venture, ventureStageById } from '@emprendedor/core';
import { submitVenture } from '../api/submitVenture';
import { useAuth } from '../auth/AuthContext';
import { DimensionDetails, dimensionAnchor } from '../components/DimensionDetails';
import { DimensionsRadar } from '../components/DimensionsRadar';
import { DimensionsTable } from '../components/DimensionsTable';
import { SourcesSection } from '../components/SourcesSection';
import { StageBadge } from '../components/StageBadge';
import { Button, Card, buttonClass } from '../components/ui';
import { useVenture } from '../state/VentureContext';

export function VentureResultPage() {
  const { result, ventureName, saveStatus, answers, setSaveStatus } = useVenture();
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(null);

  // Si se llega con un guardado pendiente por sesión vencida (tras ingresar de nuevo), se reintenta una vez.
  useEffect(() => {
    if (saveStatus !== 'unauthorized' || !session || !isVentureComplete(answers)) return;
    setSaveStatus('saving');
    void submitVenture(session.accessToken, ventureName, answers).then((r) =>
      setSaveStatus(r.ok ? 'saved' : r.unauthorized ? 'unauthorized' : 'failed'),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar: evita reintentos en bucle
  }, []);

  if (!result) return null;

  function selectDimension(id: string) {
    setOpenId(id);
    // Tras abrir la ficha, se lleva la vista hasta ella.
    requestAnimationFrame(() => document.getElementById(dimensionAnchor(id))?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }));
  }

  const counts = STAGE_IDS.map((s) => ({ s, n: result.dimensions.filter((d) => d.stage === s).length }));

  return (
    <div className="space-y-6">
      <Card>
        <h1 className="text-3xl sm:text-4xl">Resultado de tu emprendimiento</h1>
        {ventureName && (
          <p data-testid="venture-name" className="mt-3 text-lg">
            Emprendimiento: <strong className="text-navy">{ventureName}</strong>
          </p>
        )}
        <ul data-testid="stage-summary" aria-label="Dimensiones por etapa" className="mt-4 flex flex-wrap gap-3">
          {counts.map(({ s, n }) => (
            <li key={s} className="flex items-center gap-2 text-sm">
              <StageBadge stage={s} />
              <span className="font-semibold">
                {n} {n === 1 ? 'dimensión' : 'dimensiones'}
              </span>
            </li>
          ))}
        </ul>
        {saveStatus === 'failed' && (
          <p role="status" aria-label="Estado del guardado" className="mt-4 rounded-lg border border-line bg-navy-soft p-3 text-sm">
            No pudimos registrar tu diagnóstico en este momento. Tu resultado se muestra completo en esta pantalla.
          </p>
        )}
        {saveStatus === 'unauthorized' && (
          <div role="status" aria-label="Estado del guardado" className="mt-4 rounded-lg border border-line bg-navy-soft p-3 text-sm">
            <p>Tu sesión venció, por eso no pudimos guardar tu resultado. Ingresa de nuevo y lo guardamos; tus respuestas se conservan.</p>
            <Button
              className="mt-3"
              onClick={async () => {
                await signOut();
                navigate('/ingresar', { state: { from: { pathname: '/emprendimiento/resultado' } } });
              }}
            >
              Ingresar de nuevo
            </Button>
          </div>
        )}
        <Link to="/emprendimiento" className={buttonClass('secondary', 'mt-4')}>
          Volver al diagnóstico de emprendimiento
        </Link>
      </Card>

      <Card>
        <h2 className="display text-2xl">Mapa de dimensiones</h2>
        <p className="mt-1 text-sm text-muted">
          Cada número es una dimensión. Pasa el cursor, toca o enfoca con el teclado un punto para ver su promedio y su
          etapa; selecciónalo para abrir su plan de acción.
        </p>
        <div className="mt-4">
          <DimensionsRadar dimensions={result.dimensions} selected={openId ?? undefined} onSelect={selectDimension} describedBy="dimensions-table" />
        </div>
        <div className="mt-4 overflow-x-auto">
          <DimensionsTable id="dimensions-table" dimensions={result.dimensions} />
        </div>
      </Card>

      <Card>
        <h2 className="display text-2xl">Dimensiones y plan de acción</h2>
        <p className="mt-1 text-sm text-muted">
          Abre una dimensión para ver qué es y las acciones sugeridas según la etapa en que está:{' '}
          {venture.stages.map((s) => ventureStageById(s.id).name).join(', ')}.
        </p>
        <div className="mt-4">
          <DimensionDetails dimensions={result.dimensions} openId={openId} onOpenChange={setOpenId} />
        </div>
      </Card>

      <SourcesSection source={venture.sources} />

      <div className="flex justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            // La guarda de /emprendimiento/test limpia las respuestas al llegar (state.restart).
            navigate('/emprendimiento/test/1', { state: { restart: true } });
          }}
        >
          Repetir el diagnóstico
        </Button>
      </div>
    </div>
  );
}
