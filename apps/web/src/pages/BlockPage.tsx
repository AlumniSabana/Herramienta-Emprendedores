import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { scoreAnswers, testContent } from '@emprendedor/core';
import { submitDiagnostic } from '../api/submitDiagnostic';
import { useAuth } from '../auth/AuthContext';
import { LikertItem } from '../components/LikertItem';
import { Button, buttonClass, Card, ProgressBar } from '../components/ui';
import { useDiagnostic } from '../state/DiagnosticContext';

const TOTAL = testContent.blocks.length;

const INTRO_TEXT =
  'Estimado Emprendedor, este cuestionario le ayudará a perfilar su desarrollo como emprendedor, donde conocerá sus fortalezas y sus oportunidades de mejora para potenciar su perfil emprendedor. Por favor lea cuidadosamente cada una de las siguiente frases y califiquela de acuerdo a la descripción mas acertada, asi: Uno (1) si no es muy cierto; Dos (2) si es algo cierto; (3) si es cierto; Cuatro (4) si es muy cierto. Por favor responda de manera honesta, puesto que con base en lo que es usted realmente es podrá conocer el plan de acción para lograr el perfil de emprendedor que desea ser.';

export function BlockPage() {
  const number = Number(useParams().bloque);
  const block = testContent.blocks[number - 1]!;
  const navigate = useNavigate();
  const { session } = useAuth();
  const { answers, setAnswer, setResult, setSaveStatus } = useDiagnostic();
  const [showErrors, setShowErrors] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  const introDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => setShowErrors(false), [number]);

  function openIntro() {
    const dialog = introDialogRef.current;
    if (!dialog || dialog.hasAttribute('open')) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  useEffect(() => {
    if (number === 1 && Object.keys(answers).length === 0) {
      openIntro();
    }
    // Solo al entrar al bloque 1 sin respuestas previas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [number]);

  const missing = block.items.filter((i) => answers[i.id] === undefined);
  const isLast = number === TOTAL;

  function next() {
    if (missing.length > 0) {
      setShowErrors(true);
      form.current?.querySelector<HTMLInputElement>('fieldset input')?.focus();
      return;
    }
    if (!isLast) {
      navigate(`/test/${number + 1}`);
      return;
    }
    // El resultado se calcula en el navegador con la misma función que usa la API; el guardado no lo bloquea.
    setResult(scoreAnswers(answers));
    setSaveStatus('saving');
    navigate('/resultado');
    void submitDiagnostic(session!.accessToken, answers).then((r) =>
      setSaveStatus(r.ok ? 'saved' : r.unauthorized ? 'unauthorized' : 'failed'),
    );
  }

  return (
    <Card>
      <ProgressBar value={number} max={TOTAL} label="Progreso del test" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">
          Bloque {number} de {TOTAL}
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
      <p className="mt-2 text-lg font-semibold">{block.prompt}</p>

      <div ref={form} className="mt-5 space-y-4">
        {block.items.map((item) => (
          <LikertItem
            key={item.id}
            item={item}
            labels={block.scaleLabels}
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
          <Button variant="secondary" onClick={() => navigate(`/test/${number - 1}`)}>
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
          aria-labelledby="test-intro-title"
          closedby="any"
          className="m-auto w-[min(92vw,36rem)] rounded-2xl border border-line bg-card p-6 text-ink shadow-xl sm:p-8"
        >
          <p className="text-xs font-bold tracking-[0.16em] text-brand-600 uppercase">Instrucciones</p>
          <h2 id="test-intro-title" className="display mt-2 text-2xl sm:text-3xl">
            Antes de comenzar
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink">{INTRO_TEXT}</p>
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
