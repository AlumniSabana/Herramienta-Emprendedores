import { Card, Eyebrow } from '../components/ui';

const POLICY_URL =
  (import.meta.env.VITE_DATA_POLICY_URL as string | undefined) ||
  'https://www.unisabana.edu.co/politica-de-proteccion-de-datos';

export function InfoPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <Eyebrow>ACERCA DE LA HERRAMIENTA</Eyebrow>
        <h1 className="mt-2 text-3xl sm:text-4xl">Diagnóstico de perfil emprendedor</h1>
        <p className="mt-1 text-sm font-semibold text-brand-600">
          TalentHub · Universidad de La Sabana · Centro de Desarrollo Profesional
        </p>

        <p className="mt-4 leading-relaxed text-muted">
          Herramienta de autoevaluación de 9 bloques (45 afirmaciones) que identifica tu perfil emprendedor dominante y
          secundario entre cinco dimensiones, junto con tus fortalezas, oportunidades de mejora y plan de acción.
        </p>

        <div className="mt-6 border-t border-line pt-5">
          <a href={POLICY_URL} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-600 underline">
            Política de datos personales
          </a>
        </div>
      </Card>
    </div>
  );
}
