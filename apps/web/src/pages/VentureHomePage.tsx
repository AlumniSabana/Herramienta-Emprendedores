import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { STAGE_IDS, venture, ventureNameSchema, ventureStageById, type StoredVentureResult } from '@emprendedor/core';
import { useAuth } from '../auth/AuthContext';
import { Field, inputClass } from '../components/Field';
import { StageBadge } from '../components/StageBadge';
import { Button, Card, Eyebrow } from '../components/ui';
import { useVentureResults } from '../results/VentureResultsService';
import { useVenture } from '../state/VentureContext';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Bogota' });

/** "3 en Preincubación, 8 en Incubación y 4 en Aceleración" (solo las etapas con dimensiones). */
export function stageSummary(dimensions: StoredVentureResult['dimensions']): string {
  const parts = STAGE_IDS.map((s) => ({ s, n: dimensions.filter((d) => d.stage === s).length }))
    .filter((p) => p.n > 0)
    .map((p) => `${p.n} en ${ventureStageById(p.s).name}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}` : (parts[0] ?? '');
}

export function VentureHomePage() {
  const { profile } = useAuth();
  const results = useVentureResults();
  const { ventureName, setVentureName, setResult } = useVenture();
  const navigate = useNavigate();
  const [latest, setLatest] = useState<StoredVentureResult | null | undefined>(undefined); // undefined = cargando
  const [failed, setFailed] = useState(false);
  const [name, setName] = useState(ventureName);
  const [error, setError] = useState<string>();
  const touched = useRef(false);

  useEffect(() => {
    let active = true;
    results
      .getLatest()
      .then((r) => {
        if (!active) return;
        setLatest(r);
        // Con un diagnóstico previo, el nombre viene escrito (editable), salvo que la persona ya haya escrito otro.
        if (r && !touched.current) setName((current) => current || r.ventureName);
      })
      .catch(() => active && (setFailed(true), setLatest(null)));
    return () => {
      active = false;
    };
  }, [results]);

  const firstName = (profile?.name ?? '').trim().split(/\s+/)[0];

  function start(e: FormEvent) {
    e.preventDefault();
    const parsed = ventureNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(parsed.error.issues[0]!.message);
      return;
    }
    setError(undefined);
    setVentureName(parsed.data);
    // La guarda de /emprendimiento/test limpia las respuestas anteriores al llegar (state.restart).
    navigate('/emprendimiento/test/1', { state: { restart: true } });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Eyebrow>DIAGNÓSTICO DE EMPRENDIMIENTO</Eyebrow>
        <h1 className="mt-2 text-4xl sm:text-5xl">Diagnóstico de emprendimiento</h1>
        <p className="mt-2 text-lg text-muted">{firstName ? `Hola, ${firstName}.` : 'Hola.'}</p>
      </div>

      <Card>
        <h2 className="display text-2xl">Qué vas a evaluar</h2>
        <p className="mt-2 leading-relaxed text-muted">
          Son {venture.dimensions.length} dimensiones de desarrollo empresarial e innovación de tu emprendimiento, con{' '}
          {venture.dimensions.reduce((n, d) => n + d.items.length, 0)} afirmaciones que calificas de 1 a 4 según qué tanto
          las conoces, las has aplicado y las tienes documentadas. Toma unos 25 minutos. Al terminar verás el promedio de
          cada dimensión en un radar, la etapa en que está y un plan de acción para cada una.
        </p>
        <ul className="mt-4 space-y-3">
          {venture.stages.map((s) => (
            <li key={s.id} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-3">
              <StageBadge stage={s.id} className="self-start sm:mt-0.5" />
              <span className="text-sm leading-relaxed">{s.definition}</span>
            </li>
          ))}
        </ul>
      </Card>

      {latest === undefined && (
        <p role="status" className="text-muted">
          Buscando tu último resultado…
        </p>
      )}

      {failed && (
        <p role="status" className="rounded-lg border border-line bg-navy-soft p-3 text-sm">
          No pudimos consultar tus resultados guardados. Puedes hacer el diagnóstico de todos modos.
        </p>
      )}

      {latest && (
        <Card>
          <Eyebrow>TU ÚLTIMO RESULTADO</Eyebrow>
          <p className="mt-2 text-sm text-muted">{formatDate(latest.createdAt)}</p>
          <h2 className="display mt-2 text-3xl">{latest.ventureName}</h2>
          <p className="mt-1 text-muted">{stageSummary(latest.dimensions)}</p>
          <div className="mt-5">
            <Button
              onClick={() => {
                setResult({ dimensions: latest.dimensions }, latest.ventureName);
                navigate('/emprendimiento/resultado');
              }}
            >
              Ver mi resultado
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted">Tu resultado anterior se conserva en tu cuenta al rehacer el diagnóstico.</p>
        </Card>
      )}

      {latest !== undefined && (
        <Card>
          <h2 className="display text-2xl">{latest ? 'Rehacer el diagnóstico' : 'Empezar el diagnóstico'}</h2>
          <form onSubmit={start} noValidate className="mt-4 max-w-md space-y-5">
            <Field label="Nombre del emprendimiento" error={error}>
              {(c) => (
                <input
                  {...c}
                  value={name}
                  onChange={(e) => {
                    touched.current = true;
                    setName(e.target.value);
                  }}
                  autoComplete="organization"
                  maxLength={150}
                  className={inputClass}
                />
              )}
            </Field>
            <Button type="submit">{latest ? 'Rehacer el diagnóstico' : 'Empezar el diagnóstico'}</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
