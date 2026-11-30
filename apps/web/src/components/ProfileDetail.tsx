import { profileById, type CompetencyGroup, type Profile } from '@emprendedor/core';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="text-lg font-extrabold text-navy">{title}</h3>
      <div className="mt-3 space-y-2 leading-relaxed">{children}</div>
    </section>
  );
}

type Tone = 'strong' | 'develop';

const TONE_STYLES: Record<
  Tone,
  {
    card: string;
    heading: string;
    marker: string;
  }
> = {
  strong: {
    card: 'border-[#b7dec5] bg-[#f2faf5]',
    heading: 'border-[#cbe7d5] text-[#155730]',
    marker: 'text-[#1b6b3a]',
  },
  develop: {
    card: 'border-[#ebd79a] bg-[#fefaf0]',
    heading: 'border-[#f0e0b2] text-[#7a4f01]',
    marker: 'text-[#9a6300]',
  },
};

function gridClass(count: number): string {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2 || count === 4) return 'grid-cols-1 sm:grid-cols-2';
  if (count === 5) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6';
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

function cardSpanClass(count: number, index: number): string {
  if (count !== 5) return '';
  if (index < 3) return 'lg:col-span-2';
  return index === 4 ? 'sm:col-span-2 lg:col-span-3' : 'lg:col-span-3';
}

function CompetencyCards({ groups, tone }: { groups: CompetencyGroup[]; tone: Tone }) {
  const styles = TONE_STYLES[tone];
  const count = groups.length;

  return (
    <div className={`grid gap-3 ${gridClass(count)}`}>
      {groups.map((g, index) => (
        <article key={g.title} className={`rounded-xl border p-4 shadow-2xs ${styles.card} ${cardSpanClass(count, index)}`}>
          <h4 className={`border-b pb-2 text-sm font-bold ${styles.heading}`}>{g.title}</h4>
          <ul className="mt-2.5 space-y-1.5 text-sm text-ink">
            {g.items.map((item) => (
              <li key={item} className="flex items-start gap-2 leading-snug">
                <span aria-hidden="true" className={`mt-0.5 shrink-0 font-bold ${styles.marker}`}>
                  {tone === 'strong' ? '✓' : '•'}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function ProfileDetail({ profile }: { profile: Profile }) {
  return (
    <div>
      <h2 className="display text-3xl sm:text-4xl">{profile.name}</h2>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-page/70 px-4 py-3">
          <dt className="text-[11px] font-bold tracking-wider text-brand-600 uppercase">Deseo central</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{profile.centralDesire}</dd>
        </div>
        <div className="rounded-xl border border-line bg-page/70 px-4 py-3">
          <dt className="text-[11px] font-bold tracking-wider text-brand-600 uppercase">Miedo central</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{profile.centralFear}</dd>
        </div>
        <div className="rounded-xl border border-line bg-page/70 px-4 py-3">
          <dt className="text-[11px] font-bold tracking-wider text-brand-600 uppercase">Prioridad central</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{profile.centralPriority}</dd>
        </div>
      </dl>

      <Section title="Descripción">
        <div className="space-y-3 text-ink/95">
          {profile.description.split('\n\n').map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      <div className="mt-7 grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-[#b7dec5] bg-[#f2faf5] p-5">
          <h3 className="text-base font-extrabold text-[#155730]">Fortalezas</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink">{profile.strengths}</p>
        </section>

        <section className="rounded-xl border border-[#ebd79a] bg-[#fefaf0] p-5">
          <h3 className="text-base font-extrabold text-[#7a4f01]">Oportunidades de mejora</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink">{profile.improvementAreas}</p>
        </section>
      </div>

      <Section title="Competencias fuertes (lo que ya tienes desarrollado)">
        <CompetencyCards groups={profile.strongCompetencies} tone="strong" />
      </Section>

      <Section title="Competencias para potenciar">
        <CompetencyCards groups={profile.competenciesToDevelop} tone="develop" />
      </Section>

      <Section title="Perfiles emprendedores que lo complementan">
        <ul className="flex flex-wrap gap-2">
          {profile.complementaryProfiles.map((id) => (
            <li key={id} className="rounded-xl border border-line bg-page/80 px-4 py-2 text-sm font-semibold text-navy">
              {profileById(id)!.name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Consejos prácticos / plan de acción">
        <div className="rounded-xl border border-line bg-page/50 p-5">
          {profile.practicalAdvice.intro && <p className="text-sm leading-relaxed text-ink">{profile.practicalAdvice.intro}</p>}
          <ol className={`space-y-2.5 ${profile.practicalAdvice.intro ? 'mt-4' : ''}`}>
            {profile.practicalAdvice.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white"
                >
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Section>
    </div>
  );
}
