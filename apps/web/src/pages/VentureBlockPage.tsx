import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { scoreVenture, venture } from '@emprendedor/core';
import { submitVenture } from '../api/submitVenture';
import { useAuth } from '../auth/AuthContext';
import { LikertItem } from '../components/LikertItem';
import { Button, buttonClass, Card, ProgressBar } from '../components/ui';
import { useVenture } from '../state/VentureContext';

const TOTAL = venture.dimensions.length;

export function VentureBlockPage() {
  const number = Number(useParams().dimension);
  const dim = venture.dimensions[number - 1]!;
  const navigate = useNavigate();
  const { session } = useAuth();
  const { ventureName, answers, setAnswer, setResult, setSaveStatus } = useVenture();
  const [showErrors, setShowErrors] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  const introDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => setShowErrors(false), [number]);

  function openIntro() {
    const dialog = introDialogRef.current;
    if (!dialog || dialog.hasAttribute('open')) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  useEffect(() => {
    if (number === 1 && Object.keys(answers).length === 0) openIntro();
    // Solo al entrar a la primera dimensión sin respuestas previas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [number]);

  const missing = dim.items.filter((i) => answers[i.id] === undefined);
  const isLast = number === TOTAL;

  function next() {
    if (missing.length > 0) {
      setShowErrors(true);
      form.current?.querySelector<HTMLInputElement>('fieldset input')?.focus();
      return;
    }
    if (!isLast) {
      navigate(`/emprendimiento/test/${number + 1}`);
      return;
    }
    // El resultado se calcula en el navegador con la misma función que usa la API; el guardado no lo bloquea.
    setResult(scoreVenture(answers));
    setSaveStatus('saving');
    navigate('/emprendimiento/resultado');
    void submitVenture(session!.accessToken, ventureName, answers).then((r) =>
      setSaveStatus(r.ok ? 'saved' : r.unauthorized ? 'unauthorized' : 'failed'),
    );
  }

  return (
    <Card>
      <ProgressBar value={number} max={TOTAL} label="Progreso del diagnóstico" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">
          Dimensión {number} de {TOTAL}
        </h1>
        {number === 1 && (
          <button
            type="button"
            onClick={openIntro}
            className="text-sm font-semibold text-brand-600 underline hover:text-navy"
          >
            Ver instrucciones
          </button>
        )}
      </div>
      <p className="mt-2 text-lg font-semibold">{dim.name}</p>

      <details className="mt-3 rounded-lg border border-line px-4 py-3 text-sm leading-relaxed">
        <summary className="cursor-pointer font-semibold text-brand-600">¿Qué es esta dimensión?</summary>
        <div className="mt-2 space-y-2 text-ink/95">
          {dim.description.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </details>

      <div ref={form} className="mt-5 space-y-4">
        {dim.items.map((item) => (
          <LikertItem
            key={item.id}
            item={item}
            labels={venture.scaleLabels}
            value={answers[item.id]}
            onChange={(v) => setAnswer(item.id, v)}
            showError={showErrors && answers[item.id] === undefined}
          />
        ))}
      </div>

      {showErrors && missing.length > 0 && (
        <p role="alert" className="mt-4 font-semibold text-error">
          Falta responder {missing.length} {missing.length === 1 ? 'afirmación' : 'afirmaciones'} para continuar.
        </p>
      )}

      <div className="mt-6 flex justify-between gap-3">
        {number > 1 ? (
          <Button variant="secondary" onClick={() => navigate(`/emprendimiento/test/${number - 1}`)}>
            Anterior
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={next}>{isLast ? 'Finalizar' : 'Siguiente'}</Button>
      </div>

      {number === 1 && (
        <dialog
          ref={introDialogRef}
          aria-labelledby="venture-intro-title"
          closedby="any"
          className="m-auto w-[min(92vw,38rem)] rounded-2xl border border-line bg-card p-6 text-ink shadow-xl sm:p-8"
        >
          <p className="text-xs font-bold tracking-[0.16em] text-brand-600 uppercase">Instrucciones</p>
          <h2 id="venture-intro-title" className="display mt-2 text-2xl sm:text-3xl">
            Antes de comenzar
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink">{venture.intro}</p>
          <div className="mt-6 flex justify-end">
            <form method="dialog">
              <button type="submit" autoFocus className={buttonClass('primary')}>
                Comenzar
              </button>
            </form>
          </div>
        </dialog>
      )}
    </Card>
  );
}
