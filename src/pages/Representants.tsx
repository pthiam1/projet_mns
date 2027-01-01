import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, Loader2, Phone, Users } from 'lucide-react';
import { DEFAULT_REPRESENTATIVES } from '@/lib/content';
import { supabase, type Representative } from '@/lib/supabase';
import { useReveal } from '@/hooks/useReveal';

interface RepresentantsProps {
  onNavigate: (page: 'accueil' | 'programme' | 'representants' | 'adhesion') => void;
}

export default function Representants({ onNavigate }: RepresentantsProps) {
  const [representatives, setRepresentatives] = useState<Representative[]>(
    DEFAULT_REPRESENTATIVES
  );
  const [loading, setLoading] = useState(true);
  const [fallbackReason, setFallbackReason] = useState<'unavailable' | 'not-synced' | null>(null);
  const rootRef = useReveal<HTMLDivElement>();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data, error } = await supabase
        .from('representatives')
        .select('*')
        .order('display_order', { ascending: true });

      if (cancelled) return;
      if (error) {
        setFallbackReason('unavailable');
      } else if (data?.length) {
        setRepresentatives(data);
      } else {
        setFallbackReason('not-synced');
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div ref={rootRef} className="animate-fade-in">
      <section className="relative overflow-hidden bg-primary-950 pb-28 pt-40">
        <img
          src="/images/senegal-landscape.svg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/75 via-primary-950/80 to-primary-950" />
        <div className="relative mx-auto max-w-7xl px-5 text-center lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
            <Users className="h-3.5 w-3.5" />
            Le mouvement
          </span>
          <h1 className="mt-6 font-display text-5xl font-bold text-white text-balance sm:text-6xl">
            Nos représentants
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-primary-100/90">
            Découvrez les personnes qui portent l’engagement du Mouvement Nationaliste Sénégalais
            et œuvrent pour un Sénégal souverain.
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="relative z-10 -mt-12">
          {loading && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-3xl bg-white py-20 text-primary-800 shadow-xl">
              <Loader2 className="h-9 w-9 animate-spin text-gold-500" />
              <p className="text-sm font-medium text-stone-500">Chargement des représentants…</p>
            </div>
          )}

          {fallbackReason && !loading && (
            <div className="mb-8 flex items-center justify-center gap-2 rounded-xl bg-gold-50 px-4 py-3 text-center text-sm text-primary-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-gold-700" />
              {fallbackReason === 'unavailable'
                ? 'Les données en ligne sont momentanément indisponibles. Les informations locales sont affichées.'
                : 'Les représentants ne sont pas encore synchronisés. Les informations locales sont affichées.'}
            </div>
          )}

          {!loading && (
            <div className="grid gap-7 md:grid-cols-2">
              {representatives.map((representative, index) => (
                <article
                  key={representative.id}
                  className={`reveal group overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-xl shadow-stone-200/60 transition-shadow duration-300 hover:shadow-2xl ${
                    index === 0 ? 'md:col-span-2 md:grid md:grid-cols-2' : ''
                  }`}
                  style={{ ['--reveal-delay' as string]: `${index * 100}ms` }}
                >
                  <div
                    className={`relative overflow-hidden bg-primary-950 ${
                      index === 0 ? 'aspect-[4/3] md:aspect-auto md:min-h-[440px]' : 'aspect-[4/3]'
                    }`}
                  >
                    <img
                      src={representative.image_url ?? '/images/logo_MNS.png'}
                      alt={representative.name}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-950/60 via-transparent to-transparent md:from-primary-950/35" />
                    <span className="absolute bottom-5 left-5 rounded-full border border-white/25 bg-primary-950/55 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                      Représentant du mouvement
                    </span>
                  </div>

                  <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                    <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-700">
                      Engagement national
                    </span>
                    <h2 className="mt-3 font-display text-3xl font-bold text-primary-950 sm:text-4xl">
                      {representative.name}
                    </h2>
                    <p className="mt-3 text-sm font-semibold text-stone-500">
                      {representative.role}
                    </p>
                    <p className="mt-6 leading-relaxed text-stone-600">
                      {representative.description}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <a
                        href="tel:+221772656161"
                        className="inline-flex items-center gap-2 rounded-full bg-primary-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-800"
                      >
                        <Phone className="h-4 w-4 text-gold-300" />
                        Contacter le mouvement
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate('adhesion')}
                        className="group/button inline-flex items-center gap-2 rounded-full border border-stone-200 px-5 py-3 text-sm font-semibold text-primary-950 transition-colors hover:border-gold-500 hover:bg-gold-50"
                      >
                        Rejoindre le mouvement
                        <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
