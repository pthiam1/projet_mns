import { Phone } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: 'accueil' | 'programme' | 'representants' | 'adhesion') => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative overflow-hidden bg-primary-950 text-white">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, #fadb5f 0%, transparent 70%)' }}
      />
      <div className="relative mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-white">
                <img src="/images/logo_parti.png" alt="" className="h-full w-full object-contain p-0" />
              </span>
              <span className="font-display text-xl font-bold">
                Jël Liñu Moom <span className="text-gold-300">— Les Nationalistes</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-100/80">
              Parti Jël Liñu Moom — Les Nationalistes. Mouvement Nationaliste Sénégalais.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-300">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button onClick={() => onNavigate('accueil')} className="text-white/80 transition-colors hover:text-gold-300">
                  Accueil & Actualités
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('programme')} className="text-white/80 transition-colors hover:text-gold-300">
                  Notre Programme
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('representants')} className="text-white/80 transition-colors hover:text-gold-300">
                  Nos représentants
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('adhesion')} className="text-white/80 transition-colors hover:text-gold-300">
                  Devenir Membre
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-300">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <a href="tel:+221772656161" className="transition-colors hover:text-gold-300">
                  +221 77 265 61 61
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-white/50">
          © {new Date().getFullYear()} Parti Jël Liñu Moom — Les Nationalistes
        </div>
      </div>
    </footer>
  );
}
