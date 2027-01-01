import { useEffect, useState } from 'react';
import { Loader2, AlertTriangle, Quote } from 'lucide-react';
import { supabase, type ProgramDomain } from '@/lib/supabase';
import { DEFAULT_PROGRAM_DOMAINS } from '@/lib/content';
import { useReveal } from '@/hooks/useReveal';

interface ProgrammeProps {
  onNavigate: (page: 'accueil' | 'programme' | 'representants' | 'adhesion') => void;
}

export default function Programme({ onNavigate }: ProgrammeProps) {
  const [domains, setDomains] = useState<ProgramDomain[]>(DEFAULT_PROGRAM_DOMAINS);
  const [loading, setLoading] = useState(true);
  const [fallbackReason, setFallbackReason] = useState<'unavailable' | 'not-synced' | null>(null);
  const rootRef = useReveal<HTMLDivElement>();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error: err } = await supabase
        .from('program_domains')
        .select('*')
        .order('display_order', { ascending: true })
        .range(0, 49);
      if (cancelled) return;
      const defaultTitles = new Set(DEFAULT_PROGRAM_DOMAINS.map((domain) => domain.title));
      const currentDomains = data?.filter((domain) => defaultTitles.has(domain.title)) ?? [];
      if (err) {
        setFallbackReason('unavailable');
      } else if (currentDomains.length === 0) {
        setFallbackReason('not-synced');
      } else {
        setDomains(currentDomains.map((domain) => {
          const fallback = DEFAULT_PROGRAM_DOMAINS.find((item) => item.title === domain.title);
          return {
            ...domain,
            image_url: domain.image_url ?? fallback?.image_url ?? null,
            proposals:
              Array.isArray(domain.proposals) && domain.proposals.length > 0
                ? domain.proposals
                : fallback?.proposals ?? [],
          };
        }));
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div ref={rootRef} className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary-950 pb-24 pt-40 lg:pb-32">
        <img
          src="https://images.pexels.com/photos/5789376/pexels-photo-5789376.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Paysage du Sénégal"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/80 via-primary-950/70 to-primary-950" />
        <div className="relative mx-auto max-w-7xl px-5 text-center lg:px-8">
          <span className="inline-block rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold-300 animate-fade-up">
            Notre projet de société
          </span>
          <h1
            className="mt-6 font-display text-5xl font-bold text-white text-balance animate-fade-up sm:text-6xl"
            style={{ animationDelay: '140ms' }}
          >
            Le projet du
            <span className="bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent"> MNS</span>
          </h1>
          <p
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-primary-100/90 animate-fade-up"
            style={{ animationDelay: '280ms' }}
          >
            Les propositions du Mouvement Nationaliste Sénégalais pour la souveraineté, les services
            publics et l’emploi au Sénégal.
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* Domaines */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        {loading && (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <Loader2 className="h-9 w-9 animate-spin text-gold-500" />
            <p className="text-sm font-medium text-stone-500">Chargement du programme…</p>
          </div>
        )}

        {fallbackReason && !loading && (
          <div className="mb-12 flex items-center justify-center gap-2 rounded-xl bg-gold-50 px-4 py-3 text-center text-sm text-primary-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-gold-700" />
            {fallbackReason === 'unavailable'
              ? 'Supabase est momentanément inaccessible. Le programme local reste affiché.'
              : 'Le programme du MNS n’est pas encore synchronisé avec Supabase. Le contenu local reste affiché.'}
          </div>
        )}

        {!loading && (
          <div className="space-y-24">
            {domains.map((d, i) => {
              const even = i % 2 === 0;
              return (
                <article
                  key={d.id}
                  className={`reveal group grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${
                    even ? '' : 'lg:[&>*:first-child]:order-2'
                  }`}
                  style={{ ['--reveal-delay' as string]: `${(i % 2) * 80}ms` }}
                >
                  <div className="relative overflow-hidden rounded-3xl shadow-xl shadow-stone-300/50">
                    {d.image_url ? (
                      <img
                        src={d.image_url}
                        alt={d.title}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="aspect-[4/3] w-full bg-gradient-to-br from-primary-600 to-primary-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-950/50 via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400 font-display text-lg font-bold text-primary-950 shadow-lg">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-3xl font-bold text-primary-950 sm:text-4xl">
                      {d.title}
                    </h2>
                    <div className="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-gold-400 to-gold-600" />
                    <p className="mt-6 text-lg leading-relaxed text-stone-600">{d.description}</p>
                    {d.proposals.length > 0 && (
                      <ul className="mt-6 space-y-3">
                        {d.proposals.map((proposal) => (
                          <li key={proposal} className="flex items-start gap-3 text-sm leading-relaxed text-stone-600">
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-500" />
                            {proposal}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Citation + CTA */}
      <section className="relative overflow-hidden bg-primary-950 py-20 lg:py-24">
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 animate-float-slow rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-5 text-center lg:px-8">
          <Quote className="reveal mx-auto h-10 w-10 text-gold-400" />
          <blockquote className="reveal mt-6 font-display text-3xl font-medium italic leading-snug text-white text-balance sm:text-4xl" style={{ ['--reveal-delay' as string]: '100ms' }}>
            « Défense des intérêts nationaux et souveraineté pleine et entière pour le Sénégal. »
          </blockquote>
          <p className="reveal mt-6 text-sm font-semibold uppercase tracking-[0.25em] text-gold-300" style={{ ['--reveal-delay' as string]: '200ms' }}>
            — Vision du Mouvement Nationaliste Sénégalais
          </p>
          <button
            onClick={() => onNavigate('adhesion')}
            className="reveal mt-12 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-10 py-4 text-base font-bold text-primary-950 shadow-xl shadow-gold-600/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            style={{ ['--reveal-delay' as string]: '300ms' }}
          >
            Agir avec nous — Adhérer
          </button>
        </div>
      </section>
    </div>
  );
}
