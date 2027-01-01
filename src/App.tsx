import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Accueil from '@/pages/Accueil';
import Programme from '@/pages/Programme';
import Adhesion from '@/pages/Adhesion';
import Representants from '@/pages/Representants';
import Admin from '@/pages/Admin';

type Page = 'accueil' | 'programme' | 'representants' | 'adhesion';

function App() {
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    return <Admin />;
  }

  return <PublicSite />;
}

function PublicSite() {
  const [page, setPage] = useState<Page>('accueil');

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    document.title =
      page === 'accueil'
        ? 'Parti Jël Liñu Moom — Les Nationalistes'
        : page === 'programme'
          ? 'Notre programme — Parti Jël Liñu Moom'
          : page === 'representants'
            ? 'Nos représentants — Parti Jël Liñu Moom'
            : 'Devenir membre — Parti Jël Liñu Moom';
  }, [page]);

  return (
    <div className="min-h-screen bg-white">
      <Header page={page} onNavigate={navigate} />
      <main>
        {page === 'accueil' && <Accueil onNavigate={navigate} />}
        {page === 'programme' && <Programme onNavigate={navigate} />}
        {page === 'representants' && <Representants onNavigate={navigate} />}
        {page === 'adhesion' && <Adhesion />}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default App;
