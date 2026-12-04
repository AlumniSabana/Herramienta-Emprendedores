import { useState, type KeyboardEvent } from 'react';
import { venture, ventureStageById, type DimensionScore } from '@emprendedor/core';
import { STAGE_COLORS } from '../lib/stageColors';
import { DimensionTooltipCard } from './DimensionTooltipCard';

const W = 480;
const H = 440;
const CX = 240;
const CY = 220;
const R = 150;
const MIN = 1;
const MAX = 4;
const RINGS = [1, 2, 3, 4];
const N = venture.dimensions.length;

const angle = (i: number) => ((-90 + (i * 360) / N) * Math.PI) / 180;
const point = (i: number, value: number, radius = R): [number, number] => {
  const r = ((value - MIN) / (MAX - MIN)) * radius;
  return [CX + r * Math.cos(angle(i)), CY + r * Math.sin(angle(i))];
};
const polygon = (valueAt: (i: number) => number) =>
  venture.dimensions.map((_, i) => point(i, valueAt(i)).map((n) => n.toFixed(1)).join(',')).join(' ');

interface Props {
  dimensions: DimensionScore[];
  /** id de la dimensión seleccionada. */
  selected?: string;
  onSelect?: (id: string) => void;
  /** id de la tabla con los mismos datos (alternativa en texto). */
  describedBy?: string;
}

/** Radar de las 15 dimensiones (promedio de 1 a 4). Los ejes van numerados; la tabla da los nombres. */
export function DimensionsRadar({ dimensions, selected, onSelect, describedBy }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const byId = new Map(dimensions.map((d) => [d.id, d]));

  const choose = (id: string) => {
    setActive(id);
    onSelect?.(id);
  };
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(id);
    }
  };
  const anchor = (index: number, score: DimensionScore) => {
    const [x, y] = point(index, score.average);
    return { x: (x / W) * 100, y: (y / H) * 100 };
  };
  const activeIndex = venture.dimensions.findIndex((d) => d.id === active);

  return (
    <div className="relative mx-auto w-full max-w-2xl" onKeyDown={(e) => e.key === 'Escape' && setActive(null)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Radar de las 15 dimensiones del emprendimiento, promedios de 1 a 4"
        aria-describedby={describedBy}
        className="h-auto w-full"
      >
        {RINGS.slice(1).map((ring) => (
          <polygon key={ring} points={polygon(() => ring)} fill="none" stroke="var(--color-line)" strokeWidth="1.5" />
        ))}
        {venture.dimensions.map((_, i) => {
          const [x, y] = point(i, MAX);
          return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="var(--color-line)" strokeWidth="1.5" />;
        })}
        {RINGS.map((ring) => (
          <text key={ring} x={CX + 5} y={CY - ((ring - MIN) / (MAX - MIN)) * R - 3} fontSize="12" fill="var(--color-muted)" aria-hidden="true">
            {ring}
          </text>
        ))}

        <polygon
          points={polygon((i) => byId.get(venture.dimensions[i]!.id)?.average ?? MIN)}
          fill="rgba(0, 24, 94, 0.14)"
          stroke="var(--color-navy)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {venture.dimensions.map((d, i) => {
          const [x, y] = point(i, MAX, R + 20);
          return (
            <text key={d.id} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="700" fill="var(--color-navy)" aria-hidden="true">
              {d.number}
            </text>
          );
        })}

        {venture.dimensions.map((d, i) => {
          const score = byId.get(d.id);
          if (!score) return null;
          const [x, y] = point(i, score.average);
          const { pastel, dot, accent } = STAGE_COLORS[score.stage];
          const isSelected = selected === d.id;
          return (
            <g
              key={d.id}
              role="button"
              tabIndex={0}
              aria-label={`${d.number}. ${d.shortName}: ${score.average.toFixed(2)} de 4, ${ventureStageById(score.stage).name}`}
              aria-pressed={onSelect ? isSelected : undefined}
              onMouseEnter={() => setActive(d.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(d.id)}
              onBlur={() => setActive(null)}
              onClick={() => choose(d.id)}
              onKeyDown={(e) => onKey(e, d.id)}
              className="cursor-pointer outline-none [&:focus-visible_.ring]:stroke-[#2f6bff] [&:focus-visible_.ring]:stroke-[4]"
            >
              <circle cx={x} cy={y} r="16" fill="transparent" className="ring" stroke="transparent" />
              <circle cx={x} cy={y} r={isSelected ? 8 : 6} fill={isSelected ? dot : pastel} stroke={accent} strokeWidth={isSelected ? 3.5 : 2.5} />
            </g>
          );
        })}
      </svg>

      {active && activeIndex >= 0 && byId.get(active) && (
        <DimensionTooltipCard score={byId.get(active)!} anchor={anchor(activeIndex, byId.get(active)!)} />
      )}
    </div>
  );
}
