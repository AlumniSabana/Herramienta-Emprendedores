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

      <Card>
        <Eyebrow>OTRA HERRAMIENTA</Eyebrow>
        <h2 className="display mt-2 text-3xl">Diagnóstico de emprendimiento</h2>
        <p className="mt-4 leading-relaxed text-muted">
          Evalúa 15 dimensiones de desarrollo empresarial e innovación de tu emprendimiento (124 afirmaciones) y muestra en
          qué etapa está cada una —preincubación, incubación o aceleración— con un plan de acción sugerido para cada
          dimensión. Elaboración propia del CEIS (Centro de Emprendimiento e Innovación Sabana), versión de junio de 2019.
        </p>
      </Card>
    </div>
  );
}
