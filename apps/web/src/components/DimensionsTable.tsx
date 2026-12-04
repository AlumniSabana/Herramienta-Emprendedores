import { venture, type DimensionScore } from '@emprendedor/core';
import { StageBadge } from './StageBadge';

/** Alternativa en texto del radar: los mismos 15 promedios, con su etapa. */
export function DimensionsTable({ id, dimensions }: { id: string; dimensions: DimensionScore[] }) {
  return (
    <table id={id} className="w-full border-collapse text-left text-sm">
      <caption className="mb-2 text-left font-semibold text-muted">Promedio por dimensión (de 1 a 4)</caption>
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className="py-2 pr-3">N.º</th>
          <th scope="col" className="py-2 pr-3">Dimensión</th>
          <th scope="col" className="py-2 pr-3">Promedio</th>
          <th scope="col" className="py-2">Etapa</th>
        </tr>
      </thead>
      <tbody>
        {venture.dimensions.map((d) => {
          const score = dimensions.find((s) => s.id === d.id);
          if (!score) return null;
          return (
            <tr key={d.id} className="border-b border-line last:border-0">
              <td className="py-2 pr-3 font-semibold">{d.number}</td>
              <th scope="row" className="py-2 pr-3 font-semibold">{d.shortName}</th>
              <td className="py-2 pr-3">{score.average.toFixed(2)}/4</td>
              <td className="py-2">
                <StageBadge stage={score.stage} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
