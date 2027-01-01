import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  Sparkles,
  Users,
  Vote,
} from 'lucide-react';
import { supabase, type NewsItem, type Representative } from '@/lib/supabase';
import {
  DEFAULT_NEWS,
  DEFAULT_REPRESENTATIVES,
  LEGACY_SAMPLE_NEWS_TITLES,
} from '@/lib/content';
import { useReveal } from '@/hooks/useReveal';

interface AccueilProps {
  onNavigate: (page: 'accueil' | 'programme' | 'representants' | 'adhesion') => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const stats = [
  { icon: Sparkles, value: '13', label: 'Axes de propositions' },
  { icon: Users, value: 'Sénégal', label: 'Notre engagement' },
  { icon: Vote, value: 'Contact', label: '+221 77 265 61 61' },
];

export default function Accueil({ onNavigate }: AccueilProps) {
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_NEWS);
  const [representatives, setRepresentatives] = useState<Representative[]>(DEFAULT_REPRESENTATIVES);
  const [loading, setLoading] = useState(true);
  const [activeNewsIndex, setActiveNewsIndex] = useState(0);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(true);
  const [isNewsHovered, setIsNewsHovered] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [newsFallbackReason, setNewsFallbackReason] = useState<'unavailable' | 'not-synced' | null>(
    null
  );

  const rootRef = useReveal<HTMLDivElement>();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [newsResult, representativesResult] = await Promise.all([
        supabase.from('news').select('*').order('published_at', { ascending: false }).range(0, 49),
        supabase.from('representatives').select('*').order('display_order', { ascending: true }),
      ]);
      if (cancelled) return;
      const legacyTitles = new Set(LEGACY_SAMPLE_NEWS_TITLES);
      const currentNews = newsResult.data?.filter((item) => !legacyTitles.has(item.title)) ?? [];
      if (newsResult.error) {
        setNewsFallbackReason('unavailable');
      } else if (currentNews.length === 0) {
        setNewsFallbackReason('not-synced');
      }
      if (currentNews.length > 0) setNews(currentNews);
      if (representativesResult.data?.length) setRepresentatives(representativesResult.data);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setActiveNewsIndex((index) => Math.min(index, Math.max(news.length - 1, 0)));
  }, [news.length]);

  useEffect(() => {
    if (!autoPlayEnabled || isNewsHovered || isVideoPlaying || news.length < 2) return;
    const intervalId = window.setInterval(() => {
      setActiveNewsIndex((index) => (index + 1) % news.length);
    }, 6000);
    return () => window.clearInterval(intervalId);
  }, [autoPlayEnabled, isNewsHovered, isVideoPlaying, news.length]);

  const activeNews = news[activeNewsIndex] ?? news[0];

  function showNews(index: number) {
    setActiveNewsIndex((index + news.length) % news.length);
    setIsVideoPlaying(false);
  }

  return (
    <div ref={rootRef} className="animate-fade-in">
      {/* HERO */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-primary-950">
        <img
          src="https://images.pexels.com/photos/11381249/pexels-photo-11381249.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Paysage du Sénégal"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/70 via-primary-950/55 to-primary-950" />
        <div className="pointer-events-none absolute -left-32 top-1/3 h-[480px] w-[480px] animate-float-slow rounded-full bg-gold-400/10 blur-3xl" />

        <div className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-40 lg:px-8">
          <div className="max-w-3xl">
            <p
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300 animate-fade-up"
              style={{ animationDelay: '80ms' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Parti Jël Liñu Moom — Les Nationalistes
            </p>
            <h1
              className="mt-6 font-display text-5xl font-bold leading-[1.1] text-white text-balance animate-fade-up sm:text-6xl lg:text-7xl"
              style={{ animationDelay: '180ms' }}
            >
              Pour un Sénégal
              <span className="block bg-gradient-to-r from-gold-300 via-gold-400 to-gold-300 bg-clip-text text-transparent">
                souverain et maître de son avenir
              </span>
            </h1>
            <p
              className="mt-6 max-w-xl text-lg leading-relaxed text-primary-100/90 animate-fade-up"
              style={{ animationDelay: '300ms' }}
            >
              Découvrez le projet du Mouvement Nationaliste Sénégalais, fondé et dirigé par
              Tahirou Sarr, et ses propositions pour une souveraineté pleine et entière.
            </p>
            <div
              className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up"
              style={{ animationDelay: '420ms' }}
            >
              <button
                onClick={() => onNavigate('adhesion')}
                className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-8 py-4 text-base font-bold text-primary-950 shadow-xl shadow-gold-600/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gold-500/35"
              >
                Devenir membre
                <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => onNavigate('programme')}
                className="rounded-full border border-white/30 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-gold-300 hover:bg-white/10 hover:text-gold-300"
              >
                Découvrir le programme
              </button>
            </div>

            <div
              className="mt-16 flex flex-wrap gap-10 animate-fade-up"
              style={{ animationDelay: '560ms' }}
            >
              {stats.map((s) => (
                <div key={s.label} className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
                    <s.icon className="h-5 w-5 text-gold-300" />
                  </span>
                  <div>
                    <div className="font-display text-2xl font-bold text-white">{s.value}</div>
                    <div className="text-xs uppercase tracking-wider text-primary-200/80">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* ACTUALITES */}
      <section className="py-20 lg:py-28">
        <div className="reveal mx-auto mb-14 max-w-7xl px-5 text-center lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-gold-600">Médias</span>
          <h2 className="mt-3 font-display text-4xl font-bold text-primary-950 sm:text-5xl">
            Nos actualités
          </h2>
          <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-gold-400 to-gold-600" />
          <p className="mx-auto mt-5 max-w-2xl text-stone-600">
            Découvrez les activités du mouvement, ses propositions et ses actions de proximité
            partout au Sénégal.
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center gap-4 py-20 text-primary-800">
            <Loader2 className="h-9 w-9 animate-spin text-gold-500" />
            <p className="text-sm font-medium text-stone-500">Chargement des actualités…</p>
          </div>
        )}

        {newsFallbackReason && !loading && (
          <div className="mx-auto mb-8 flex max-w-7xl items-center justify-center gap-2 rounded-xl bg-gold-50 px-4 py-3 text-center text-sm text-primary-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-gold-700" />
            {newsFallbackReason === 'unavailable'
              ? 'Supabase est momentanément inaccessible. Les actualités locales restent affichées.'
              : 'Les actualités du MNS ne sont pas encore synchronisées avec Supabase. Le contenu local reste affiché.'}
          </div>
        )}

        {!loading && activeNews && (
          <div
            className="reveal overflow-hidden bg-primary-950 shadow-2xl shadow-primary-950/20"
            onMouseEnter={() => setIsNewsHovered(true)}
            onMouseLeave={() => setIsNewsHovered(false)}
            aria-roledescription="carrousel"
            aria-label="Actualités du mouvement"
          >
            <div className="relative h-[50vh] min-h-[320px] bg-primary-900 sm:h-[65vh] sm:min-h-[440px] lg:min-h-[560px]">
                {activeNews.video_url ? (
                  <video
                    key={activeNews.id}
                    className="absolute inset-0 h-full w-full object-cover"
                    src={activeNews.video_url}
                    poster={activeNews.image_url ?? undefined}
                    controls
                    preload="metadata"
                    playsInline
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                    onEnded={() => setIsVideoPlaying(false)}
                  />
                ) : activeNews.image_url ? (
                  <img
                    key={activeNews.id}
                    src={activeNews.image_url}
                    alt={activeNews.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-700 to-primary-950" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/10 to-transparent" />
            </div>
            <article
              key={activeNews.id}
              className="relative mx-auto flex max-w-7xl flex-col justify-center px-5 pb-8 pt-6 sm:px-8 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:px-8 lg:pb-12 lg:pt-8"
              aria-live="polite"
              aria-roledescription="diapositive"
            >
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="rounded-full bg-gold-400/15 px-3 py-1 font-semibold uppercase tracking-wider text-gold-300">
                    Actualité
                  </span>
                  <span className="flex items-center gap-1.5 text-primary-200/80">
                    <Calendar className="h-3.5 w-3.5" />
                    <time dateTime={activeNews.published_at}>
                      {formatDate(activeNews.published_at)}
                    </time>
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                  {activeNews.title}
                </h3>
                <p className="mt-4 leading-relaxed text-primary-100/85">
                  {activeNews.description}
                </p>
              </div>

              {news.length > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 lg:mt-0 lg:shrink-0 lg:flex-col lg:items-end">
                  <div className="flex items-center gap-2" aria-label="Choisir une actualité">
                    {news.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => showNews(index)}
                        aria-label={`Afficher l’actualité ${index + 1} : ${item.title}`}
                        aria-current={index === activeNewsIndex ? 'true' : undefined}
                        className={`h-2.5 rounded-full transition-all ${
                          index === activeNewsIndex
                            ? 'w-7 bg-gold-400'
                            : 'w-2.5 bg-white/35 hover:bg-white/70'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs tabular-nums text-primary-200/80">
                      {activeNewsIndex + 1} / {news.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => showNews(activeNewsIndex - 1)}
                      aria-label="Actualité précédente"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-gold-400 hover:text-gold-300"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => showNews(activeNewsIndex + 1)}
                      aria-label="Actualité suivante"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-gold-400 hover:text-gold-300"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoPlayEnabled((enabled) => !enabled)}
                      aria-label={
                        autoPlayEnabled ? 'Mettre le défilement en pause' : 'Reprendre le défilement'
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 text-primary-950 transition-colors hover:bg-gold-300"
                    >
                      {autoPlayEnabled ? (
                        <Pause className="h-4 w-4" fill="currentColor" />
                      ) : (
                        <Play className="h-4 w-4" fill="currentColor" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </article>
          </div>
        )}
      </section>

      {/* REPRESENTANT */}
      <section className="bg-stone-50 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="reveal mb-12 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-gold-600">Le mouvement</span>
            <h2 className="mt-3 font-display text-4xl font-bold text-primary-950 sm:text-5xl">
              Notre représentant
            </h2>
          </div>
          <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-stone-200/70 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
           {/* representant 1 */}
            {representatives.slice(0, 1).map((rep) => (
              <div key={rep.id} className="relative">
                <img
                  src={rep.image_url ?? 'https://images.pexels.com/photos/11381249/pexels-photo-11381249.jpeg?auto=compress&cs=tinysrgb&w=1920'}
                  alt={rep.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/30 to-transparent" />
              </div>
            ))}
            <div className="p-8 md:p-12">
              {representatives.slice(0, 1).map((rep) => (
                <div key={rep.id}>
                  <h3 className="font-display text-2xl font-bold text-primary-950">{rep.name}</h3>
                  <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-gold-400">
                    {rep.name}
                  </p>
                  <p className="mt-4 leading-relaxed text-primary-800">{rep.description}</p>
                  <button
                    onClick={() => onNavigate('representants')}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-8 py-3 text-sm font-bold text-primary-950 shadow-xl shadow-gold-600/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                  >
                    Découvrir l’équipe
                    <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VALEURS */}
      <section className="relative overflow-hidden bg-primary-950 py-20 lg:py-28">
        <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 animate-float-slow rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <div className="reveal mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-gold-300">Nos valeurs</span>
            <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
              Un engagement pour chaque Sénégalais
            </h2>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {[
              {
                title: 'Souveraineté',
                text: 'Produire, décider et bâtir ici, avec les ressources et les talents du Sénégal.',
              },
              {
                title: 'Justice sociale',
                text: 'Réduire les inégalités pour que chaque région, chaque famille compte et progresse.',
              },
              {
                title: 'Jeunesse',
                text: 'Placer l\'éducation et l\'emploi des jeunes au cœur de toutes les politiques publiques.',
              },
            ].map((v, i) => (
              <div
                key={v.title}
                className="reveal group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all duration-500 hover:border-gold-400/40 hover:bg-white/10"
                style={{ ['--reveal-delay' as string]: `${i * 130}ms` }}
              >
                <div className="font-display text-4xl font-bold text-gold-400/40 transition-colors duration-300 group-hover:text-gold-400">
                  0{i + 1}
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-white">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-primary-100/80">{v.text}</p>
              </div>
            ))}
          </div>

          <div className="reveal mt-14 text-center">
            <button
              onClick={() => onNavigate('adhesion')}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-10 py-4 text-base font-bold text-primary-950 shadow-xl shadow-gold-600/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              Rejoindre le mouvement
              <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
