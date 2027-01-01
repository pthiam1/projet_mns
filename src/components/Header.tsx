import { useEffect, useState } from 'react';
import { Menu, X, UserPlus } from 'lucide-react';

interface HeaderProps {
  page: 'accueil' | 'programme' | 'representants' | 'adhesion';
  onNavigate: (page: 'accueil' | 'programme' | 'representants' | 'adhesion') => void;
}

const links: { key: HeaderProps['page']; label: string }[] = [
  { key: 'accueil', label: 'Accueil' },
  { key: 'programme', label: 'Programme' },
  { key: 'representants', label: 'Représentants' },
];

export default function Header({ page, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (p: HeaderProps['page']) => {
    setOpen(false);
    onNavigate(p);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open
          ? 'bg-primary-950/95 backdrop-blur-md shadow-lg shadow-primary-950/30'
          : 'bg-gradient-to-b from-primary-950/80 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <button onClick={() => go('accueil')} className="group/logo flex items-center gap-3 text-left">
          <span className="relative isolate block h-14 w-14 shrink-0">
            <span
              aria-hidden="true"
              className="logo-orbit-ring pointer-events-none absolute -inset-1 rounded-full opacity-80 transition-opacity duration-500 group-hover/logo:opacity-100"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-0.5 rounded-full bg-gold-400/20 opacity-60 blur-md transition-opacity duration-500 group-hover/logo:opacity-100"
            />
            <span className="logo-motion relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white shadow-md shadow-gold-600/30">
              <img src="/images/logo_parti.png" alt="" className="h-full w-full object-contain p-0" />
            </span>
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold text-white">
              Jël Liñu Moom
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.22em] text-primary-200">
              Les Nationalistes
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button
              key={l.key}
              onClick={() => go(l.key)}
              className={`relative rounded-full px-5 py-2 text-sm font-medium transition-colors duration-300 ${
                page === l.key
                  ? 'text-gold-300'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {l.label}
              <span
                className={`absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-gold-400 transition-all duration-300 ${
                  page === l.key ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                }`}
              />
            </button>
          ))}
          <button
            onClick={() => go('adhesion')}
            className={`ml-3 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
              page === 'adhesion'
                ? 'bg-gold-300 text-primary-950'
                : 'bg-gradient-to-r from-gold-400 to-gold-500 text-primary-950'
            }`}
          >
            <UserPlus className="h-4 w-4" strokeWidth={2.4} />
            Devenir membre
          </button>
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 md:hidden"
          aria-label="Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div
        className={`overflow-hidden transition-all duration-400 md:hidden ${
          open ? 'max-h-72 border-t border-white/10' : 'max-h-0'
        }`}
      >
        <nav className="flex flex-col gap-1 px-5 pb-5 pt-3">
          {links.map((l) => (
            <button
              key={l.key}
              onClick={() => go(l.key)}
              className={`rounded-xl px-4 py-3 text-left text-base font-medium transition-colors ${
                page === l.key
                  ? 'bg-white/10 text-gold-300'
                  : 'text-white/85 hover:bg-white/5 hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => go('adhesion')}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-3 text-base font-semibold text-primary-950"
          >
            <UserPlus className="h-5 w-5" />
            Devenir membre
          </button>
        </nav>
      </div>
    </header>
  );
}
