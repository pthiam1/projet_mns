import { useState } from 'react';
import { Loader2, CheckCircle2, AlertTriangle, UserPlus, MapPin, Phone, User, Flag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useReveal } from '@/hooks/useReveal';

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface FormState {
  first_name: string;
  last_name: string;
  phone: string;
  city: string;
  country: string;
}

const initialForm: FormState = {
  first_name: '',
  last_name: '',
  phone: '',
  city: '',
  country: 'Sénégal',
};

const countries = [
  'Sénégal', 'France', 'Côte d’Ivoire', 'Mali', 'Mauritanie', 'Guinée',
  'Gambie', 'États-Unis', 'Canada', 'Belgique', 'Italie', 'Espagne', 'Autre',
];

const benefits = [
  'Participer aux meetings et grandes consultations internes',
  'Recevoir en avant-première nos propositions et analyses',
  'Militer sur le terrain avec nos équipes régionnelles',
  'Élire et être élu aux instances du parti',
];

export default function Adhesion() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const rootRef = useReveal<HTMLDivElement>();

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const valid =
    form.first_name.trim().length > 0 &&
    form.last_name.trim().length > 0 &&
    form.phone.trim().length > 0 &&
    form.city.trim().length > 0 &&
    form.country.trim().length > 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || status === 'submitting') return;
    setStatus('submitting');
    setErrorMsg('');

    const { error } = await supabase.from('members').insert({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      country: form.country,
    });

    if (error) {
      setErrorMsg(
        error.message.includes('row-level security') || error.message.includes('permission')
          ? 'L’enregistrement a été refusé. Merci de réessayer dans quelques instants.'
          : 'Une erreur est survenue. Merci de réessayer.'
      );
      setStatus('error');
      return;
    }
    setStatus('success');
  };

  return (
    <div ref={rootRef} className="animate-fade-in">
      {/* Hero band */}
      <section className="relative overflow-hidden bg-primary-950 pb-28 pt-40">
        <img
          src="https://images.pexels.com/photos/18189724/pexels-photo-18189724.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Paysage du Sénégal"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/80 via-primary-950/70 to-primary-950" />
        <div className="relative mx-auto max-w-7xl px-5 text-center lg:px-8">
          <span className="inline-block rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold-300 animate-fade-up">
            Rejoignez le mouvement
          </span>
          <h1 className="mt-6 font-display text-5xl font-bold text-white text-balance animate-fade-up sm:text-6xl" style={{ animationDelay: '140ms' }}>
            Devenir membre
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-primary-100/90 animate-fade-up" style={{ animationDelay: '280ms' }}>
            Une minute pour vous inscrire, une vie d’engagement pour le Sénégal. L’adhésion est gratuite.
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      <section className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="relative z-10 -mt-16 grid gap-8 lg:grid-cols-5">
          {/* Benefits card */}
          <div className="reveal rounded-3xl bg-primary-950 p-9 text-white shadow-2xl shadow-primary-950/25 lg:col-span-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400">
              <Flag className="h-5 w-5 text-primary-950" strokeWidth={2.4} />
            </span>
            <h2 className="mt-6 font-display text-2xl font-bold">
              Pourquoi adhérer ?
            </h2>
            <ul className="mt-6 space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm leading-relaxed text-primary-100/90">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-white/5 p-5 text-sm leading-relaxed text-primary-100/80">
              Vos informations restent confidentielles et ne servent qu’à votre inscription au
              mouvement.
            </div>
          </div>

          {/* Form card */}
          <div className="reveal rounded-3xl border border-stone-100 bg-white p-9 shadow-2xl shadow-stone-200/70 lg:col-span-3" style={{ ['--reveal-delay' as string]: '120ms' }}>
            {status === 'success' ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
                  <CheckCircle2 className="h-11 w-11 text-primary-600" />
                </span>
                <h2 className="mt-6 font-display text-3xl font-bold text-primary-950">
                  Bienvenue dans le mouvement !
                </h2>
                <p className="mt-4 max-w-md leading-relaxed text-stone-600">
                  Merci {form.first_name}. Votre demande d’adhésion a bien été enregistrée. Notre
                  équipe vous contactera au {form.phone} très prochainement.
                </p>
                <button
                  onClick={() => {
                    setForm(initialForm);
                    setStatus('idle');
                  }}
                  className="mt-8 rounded-full border border-primary-600 px-8 py-3 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50"
                >
                  Inscrire une autre personne
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="font-display text-2xl font-bold text-primary-950">
                  Formulaire d’adhésion
                </h2>
                <p className="mt-2 text-sm text-stone-500">
                  Tous les champs sont obligatoires.
                </p>

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                      <User className="h-4 w-4 text-gold-600" /> Prénom
                    </span>
                    <input
                      type="text"
                      value={form.first_name}
                      onChange={set('first_name')}
                      required
                      maxLength={100}
                      placeholder="Awa"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition-all duration-200 placeholder:text-stone-400 focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                      <User className="h-4 w-4 text-gold-600" /> Nom
                    </span>
                    <input
                      type="text"
                      value={form.last_name}
                      onChange={set('last_name')}
                      required
                      maxLength={100}
                      placeholder="Diallo"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition-all duration-200 placeholder:text-stone-400 focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                      <Phone className="h-4 w-4 text-gold-600" /> Numéro de téléphone
                    </span>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={set('phone')}
                      required
                      maxLength={30}
                      placeholder="+221 77 000 00 00"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition-all duration-200 placeholder:text-stone-400 focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                      <MapPin className="h-4 w-4 text-gold-600" /> Ville
                    </span>
                    <input
                      type="text"
                      value={form.city}
                      onChange={set('city')}
                      required
                      maxLength={100}
                      placeholder="Dakar"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition-all duration-200 placeholder:text-stone-400 focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                      <MapPin className="h-4 w-4 text-gold-600" /> Pays
                    </span>
                    <select
                      value={form.country}
                      onChange={set('country')}
                      required
                      className="w-full appearance-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 outline-none transition-all duration-200 focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-400/20"
                    >
                      {countries.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {status === 'error' && (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-brick-200 bg-brick-50 px-5 py-4 text-sm text-brick-800">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brick-600" />
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!valid || status === 'submitting'}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 to-gold-500 px-8 py-4 text-base font-bold text-primary-950 shadow-lg shadow-gold-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Envoi en cours…
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-5 w-5" strokeWidth={2.4} />
                      Confirmer mon adhésion
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="h-20" />
      </section>
    </div>
  );
}
