import { ventureStageById, type StageId } from '@emprendedor/core';
import { STAGE_COLORS } from '../lib/stageColors';

/** Etiqueta con el nombre de la etapa (el color nunca es lo único que la distingue: lleva el texto). */
export function StageBadge({ stage, className = '' }: { stage: StageId; className?: string }) {
  const { pastel, accent } = STAGE_COLORS[stage];
  return (
    <span
      style={{ backgroundColor: pastel, color: accent, borderColor: accent }}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${className}`}
    >
      {ventureStageById(stage).name}
    </span>
  );
}
