import type { CSSProperties } from 'react';
import { ventureDimensionById, type DimensionScore } from '@emprendedor/core';
import { StageBadge } from './StageBadge';

interface Props {
  score: DimensionScore;
  /** Posición del punto dentro del radar, en porcentaje (0-100). */
  anchor: { x: number; y: number };
}

export function DimensionTooltipCard({ score, anchor }: Props) {
  const dim = ventureDimensionById(score.id)!;
  const above = anchor.y > 50;
  // El ancho de la tarjeta es 16rem: se limita el centro para que nunca salga del radar.
  const style: CSSProperties = {
    left: `clamp(8rem, ${anchor.x}%, calc(100% - 8rem))`,
    ...(above ? { bottom: `${100 - anchor.y + 4}%` } : { top: `${anchor.y + 4}%` }),
    transform: 'translateX(-50%)',
  };
  return (
    <div
      role="status"
      style={style}
      className="pointer-events-none absolute z-10 w-64 rounded-lg border border-navy bg-white p-3 text-sm shadow-lg"
    >
      <p className="flex items-baseline justify-between gap-2">
        <strong className="text-base text-navy">
          {dim.number}. {dim.shortName}
        </strong>
        <span className="font-bold">{score.average.toFixed(2)}/4</span>
      </p>
      <p className="mt-1.5">
        <StageBadge stage={score.stage} />
      </p>
    </div>
  );
}
