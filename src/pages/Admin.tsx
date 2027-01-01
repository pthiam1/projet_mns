import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowLeft, ImagePlus, Loader2, LogOut, Newspaper, Upload } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { supabase, type NewsItem } from '@/lib/supabase';

const NEWS_MEDIA_BUCKET = 'news-media';
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const allowedExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [accessStatus, setAccessStatus] = useState<'checking' | 'signed-out' | 'unauthorized' | 'authenticated'>(
    'checking'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsError, setNewsError] = useState('');

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!nextSession) {
        setSession(null);
        setAccessStatus('signed-out');
      } else if (nextSession.user.app_metadata.role === 'admin') {
        setSession(nextSession);
        setAccessStatus('authenticated');
      } else {
        setSession(null);
        setAccessStatus('unauthorized');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!mediaFile) {
      setPreviewUrl('');
      return;
    }

    const url = URL.createObjectURL(mediaFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [mediaFile]);

  useEffect(() => {
    if (accessStatus !== 'authenticated') return;
    let cancelled = false;

    (async () => {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .order('published_at', { ascending: false })
        .limit(20);

      if (cancelled) return;
      if (error) {
        setNewsError(`Impossible de charger les actualités : ${error.message}`);
      } else {
        setNews(data ?? []);
        setNewsError('');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accessStatus, session?.user.id]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loginSubmitting) return;
    setLoginSubmitting(true);
    setLoginError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoginError(`Connexion impossible : ${error.message}`);
      setLoginSubmitting(false);
      return;
    }

    if (data.user.app_metadata.role !== 'admin') {
      const { error: signOutError } = await supabase.auth.signOut();
      setLoginError(
        signOutError
          ? `Ce compte n’a pas les droits administrateur et la déconnexion a échoué : ${signOutError.message}`
          : 'Ce compte Supabase n’est pas autorisé à administrer les actualités.'
      );
      setAccessStatus('signed-out');
      setLoginSubmitting(false);
      return;
    }

    setSession(data.session);
    setAccessStatus('authenticated');
    setPassword('');
    setLoginSubmitting(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setLoginError(`Déconnexion impossible : ${error.message}`);
      return;
    }
    setSession(null);
    setAccessStatus('signed-out');
  }

  function handleMediaChange(file: File | undefined) {
    setFormError('');
    setFormSuccess('');

    if (!file) {
      setMediaFile(null);
      return;
    }
    if (!allowedExtensions[file.type]) {
      setMediaFile(null);
      setFormError('Choisissez une image JPEG, PNG ou WebP, ou une vidéo MP4 ou WebM.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setMediaFile(null);
      setFormError('Le fichier dépasse la limite de 50 Mo.');
      return;
    }
    setMediaFile(file);
  }

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !session || !mediaFile) return;

    const extension = allowedExtensions[mediaFile.type];
    if (!extension) {
      setFormError('Le format de ce fichier n’est pas pris en charge.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    setFormSuccess('');

    const storagePath = `${crypto.randomUUID()}.${extension}`;
    const storage = supabase.storage.from(NEWS_MEDIA_BUCKET);
    const { data: uploadedMedia, error: uploadError } = await storage.upload(
      storagePath,
      mediaFile,
      { cacheControl: '3600', contentType: mediaFile.type, upsert: false }
    );

    if (uploadError) {
      setFormError(`Échec de l’envoi du média : ${uploadError.message}`);
      setSubmitting(false);
      return;
    }

    const { data: publicUrl } = storage.getPublicUrl(uploadedMedia.path);
    const mediaIsVideo = mediaFile.type.startsWith('video/');
    const { data: newItem, error: insertError } = await supabase
      .from('news')
      .insert({
        title: title.trim(),
        description: description.trim(),
        image_url: mediaIsVideo ? null : publicUrl.publicUrl,
        video_url: mediaIsVideo ? publicUrl.publicUrl : null,
        published_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (insertError) {
      const { error: cleanupError } = await storage.remove([uploadedMedia.path]);
      setFormError(
        cleanupError
          ? `Échec de l’enregistrement de l’actualité : ${insertError.message}. Le fichier n’a pas pu être supprimé : ${cleanupError.message}`
          : `Échec de l’enregistrement de l’actualité : ${insertError.message}`
      );
      setSubmitting(false);
      return;
    }

    setNews((items) => [newItem, ...items].slice(0, 20));
    setTitle('');
    setDescription('');
    setMediaFile(null);
    setFormSuccess('L’actualité a été publiée avec succès.');
    setSubmitting(false);
  }

  useEffect(() => {
    document.title = 'Administration — Parti Jël Liñu Moom';
  }, []);

  return (
    <main className="min-h-screen bg-stone-50">
      <header className="border-b border-white/10 bg-primary-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">
          <a href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary-100 transition-colors hover:text-gold-300">
            <ArrowLeft className="h-4 w-4" />
            Retour au site
          </a>
          <span className="font-display text-lg font-bold">Administration MNS</span>
          {accessStatus === 'authenticated' ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-gold-400 hover:text-gold-300"
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          ) : (
            <span className="w-24" aria-hidden="true" />
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
        {accessStatus === 'checking' ? (
          <div className="flex flex-col items-center gap-4 py-24 text-primary-800">
            <Loader2 className="h-9 w-9 animate-spin text-gold-500" />
            <p className="text-sm text-stone-500">Vérification de la session…</p>
          </div>
        ) : accessStatus !== 'authenticated' ? (
          <div className="mx-auto max-w-md rounded-3xl border border-stone-100 bg-white p-8 shadow-xl sm:p-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-100 text-primary-900">
              <Newspaper className="h-6 w-6" />
            </span>
            <h1 className="mt-6 font-display text-3xl font-bold text-primary-950">
              Accès administrateur
            </h1>
            <p className="mt-3 leading-relaxed text-stone-600">
              Connectez-vous avec un compte Supabase autorisé à gérer les actualités.
            </p>

            {accessStatus === 'unauthorized' && !loginError && (
              <div className="mt-6 flex items-start gap-3 rounded-xl bg-gold-50 px-4 py-3 text-sm text-primary-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
                Ce compte n’a pas les droits administrateur.
              </div>
            )}

            {loginError && (
              <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl bg-brick-50 px-4 py-3 text-sm text-brick-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brick-600" />
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-stone-700">Adresse e-mail</span>
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-stone-700">Mot de passe</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                />
              </label>
              <button
                type="submit"
                disabled={loginSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-5 py-3.5 font-bold text-primary-950 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60"
              >
                {loginSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
                {loginSubmitting ? 'Connexion…' : 'Se connecter'}
              </button>
            </form>
          </div>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className="rounded-3xl border border-stone-100 bg-white p-7 shadow-lg sm:p-9">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-100 text-primary-900">
                <ImagePlus className="h-5 w-5" />
              </span>
              <h1 className="mt-5 font-display text-2xl font-bold text-primary-950">
                Ajouter une actualité
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">
                L’actualité sera publiée immédiatement sur la page d’accueil.
              </p>

              {formError && (
                <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl bg-brick-50 px-4 py-3 text-sm text-brick-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brick-600" />
                  {formError}
                </div>
              )}
              {formSuccess && (
                <p role="status" className="mt-6 rounded-xl bg-primary-50 px-4 py-3 text-sm font-medium text-primary-800">
                  {formSuccess}
                </p>
              )}

              <form onSubmit={handlePublish} className="mt-7 space-y-5">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-stone-700">Titre</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                    maxLength={180}
                    placeholder="Titre de l’actualité"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-stone-700">Description</span>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                    maxLength={5000}
                    rows={5}
                    placeholder="Décrivez cette actualité…"
                    className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-stone-700">
                    Photo ou vidéo
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                    required
                    onChange={(event) => handleMediaChange(event.target.files?.[0])}
                    className="block w-full cursor-pointer rounded-xl border border-stone-200 bg-stone-50 text-sm text-stone-600 file:mr-4 file:border-0 file:bg-primary-950 file:px-4 file:py-3 file:font-semibold file:text-white hover:file:bg-primary-800"
                  />
                  <span className="mt-2 block text-xs text-stone-500">
                    JPEG, PNG, WebP, MP4 ou WebM — maximum 50 Mo.
                  </span>
                </label>

                {mediaFile && previewUrl && (
                  <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-950">
                    {mediaFile.type.startsWith('video/') ? (
                      <video src={previewUrl} controls className="max-h-72 w-full object-contain" />
                    ) : (
                      <img src={previewUrl} alt="Aperçu du média choisi" className="max-h-72 w-full object-contain" />
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !session}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-5 py-3.5 font-bold text-primary-950 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Publication en cours…
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      Publier l’actualité
                    </>
                  )}
                </button>
              </form>
            </section>

            <section>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-700">
                    Publication
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-primary-950">
                    Actualités récentes
                  </h2>
                </div>
                <span className="text-sm text-stone-500">{news.length} affichée(s)</span>
              </div>

              {newsError && (
                <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl bg-brick-50 px-4 py-3 text-sm text-brick-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brick-600" />
                  {newsError}
                </div>
              )}

              {news.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                  Aucune actualité récente à afficher.
                </div>
              ) : (
                <div className="space-y-4">
                  {news.map((item) => (
                    <article
                      key={item.id}
                      className="flex gap-4 rounded-2xl border border-stone-100 bg-white p-4 shadow-sm"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-primary-950">
                        {item.video_url ? (
                          <video src={item.video_url} className="h-full w-full object-cover" muted />
                        ) : item.image_url ? (
                          <img src={item.image_url} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0 py-1">
                        <time
                          dateTime={item.published_at}
                          className="text-xs font-medium text-stone-400"
                        >
                          {formatDate(item.published_at)}
                        </time>
                        <h3 className="mt-1 line-clamp-2 font-display font-bold text-primary-950">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-600">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
