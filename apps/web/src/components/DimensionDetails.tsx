import { STAGE_IDS, venture, ventureStageById, type DimensionScore } from '@emprendedor/core';
import { StageBadge } from './StageBadge';

export const dimensionAnchor = (id: string) => `dimension-${id}`;

interface Props {
  dimensions: DimensionScore[];
  /** Dimensión abierta (la elegida en el radar); null = todas cerradas. */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
}

/** Una ficha desplegable por dimensión: qué es y el plan de acción para la etapa en que está. */
export function DimensionDetails({ dimensions, openId, onOpenChange }: Props) {
  return (
    <div className="space-y-3">
      {venture.dimensions.map((d) => {
        const score = dimensions.find((s) => s.id === d.id);
        if (!score) return null;
        const stage = ventureStageById(score.stage);
        const others = STAGE_IDS.filter((s) => s !== score.stage);
        return (
          <details
            key={d.id}
            id={dimensionAnchor(d.id)}
            open={openId === d.id}
            onToggle={(e) => {
              const open = (e.currentTarget as HTMLDetailsElement).open;
              if (open && openId !== d.id) onOpenChange(d.id);
              if (!open && openId === d.id) onOpenChange(null);
            }}
            className="group rounded-xl border border-line bg-card open:shadow-xs"
          >
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 marker:hidden hover:bg-page">
              <span
                aria-hidden="true"
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white"
              >
                {d.number}
              </span>
              <span className="min-w-0 flex-1 font-bold text-navy">{d.name}</span>
              <span className="text-sm font-semibold">{score.average.toFixed(2)}/4</span>
              <StageBadge stage={score.stage} />
            </summary>

            <div className="space-y-5 border-t border-line px-4 py-4 text-sm leading-relaxed">
              <section>
                <h3 className="font-extrabold text-navy">¿Qué es esta dimensión?</h3>
                <div className="mt-2 space-y-2 text-ink/95">
                  {d.description.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-line bg-page/60 p-4">
                <h3 className="flex flex-wrap items-center gap-2 font-extrabold text-navy">
                  Plan de acción para tu etapa <StageBadge stage={score.stage} />
                </h3>
                <p className="mt-1 text-xs text-muted italic">{stage.definition}</p>
                <ol className="mt-3 space-y-2">
                  {d.plan[score.stage].map((step, i) => (
                    <li key={step} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white"
                      >
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <details className="rounded-xl border border-line px-4 py-3">
                <summary className="cursor-pointer font-semibold text-brand-600">Ver el plan de las otras etapas</summary>
                <div className="mt-3 space-y-4">
                  {others.map((s) => (
                    <div key={s}>
                      <p className="flex items-center gap-2 font-bold text-navy">
                        <StageBadge stage={s} />
                      </p>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5">
                        {d.plan[s].map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </details>
        );
      })}
    </div>
  );
}
