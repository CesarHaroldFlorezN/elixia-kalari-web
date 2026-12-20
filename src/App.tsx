import { useEffect, useState } from 'react';
import type { DecorSubcategory, PublicCatalogItem, PublicTab } from './types';
import { PUBLIC_SITE_CONFIG, PUBLIC_TEACHING_CARD } from './config/siteConfig';
import { getPublicCatalog } from './services/catalogService';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { ProductShowcaseView } from './components/ProductShowcaseView';
import { ProductModal } from './components/ProductModal';
import { TeachingCardView } from './components/TeachingCardView';

function tabFromHash(): PublicTab {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'elixia' || hash === 'bienestar') return 'elixia';
  if (hash === 'decor' || hash === 'kalari-decor') return 'decor';
  if (hash === 'aprende' || hash === 'kalari-aprende') return 'aprende';
  if (hash === 'docencia' || hash === 'tarjeta-docencia') return 'docencia';
  return 'inicio';
}

export function App() {
  const [activeTab, setActiveTab] = useState<PublicTab>(tabFromHash);
  const [decorFilter, setDecorFilter] = useState<DecorSubcategory>('todos');
  const [selectedProduct, setSelectedProduct] = useState<PublicCatalogItem | null>(null);

  useEffect(() => {
    const onHash = () => setActiveTab(tabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (tab: PublicTab, decorSub?: DecorSubcategory) => {
    if (decorSub) setDecorFilter(decorSub);
    setActiveTab(tab);
    window.history.replaceState(null, '', `#${tab}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allItems = getPublicCatalog();
  const featuredItems = [
    allItems.find((i) => i.id === 'kd-lirios-7'),
    allItems.find((i) => i.id === 'kd-disfraz-infantil'),
    allItems.find((i) => i.id === 'ek-noni'),
  ].filter((x): x is PublicCatalogItem => Boolean(x));

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1D1D1F]">
      <Navbar activeTab={activeTab} onSelectTab={(tab) => navigate(tab)} config={PUBLIC_SITE_CONFIG} />

      <main className="flex-1">
        <div key={activeTab} className="view-enter">
          {activeTab === 'inicio' && (
            <HomeView
              config={PUBLIC_SITE_CONFIG}
              featuredItems={featuredItems}
              onNavigate={navigate}
              onSelectProduct={setSelectedProduct}
            />
          )}

          {activeTab === 'elixia' && (
            <ProductShowcaseView
              division="elixia"
              items={getPublicCatalog('elixia')}
              config={PUBLIC_SITE_CONFIG}
              decorFilter="todos"
              onChangeDecorFilter={setDecorFilter}
              onSelectProduct={setSelectedProduct}
            />
          )}

          {activeTab === 'decor' && (
            <ProductShowcaseView
              division="decor"
              items={getPublicCatalog('decor')}
              config={PUBLIC_SITE_CONFIG}
              decorFilter={decorFilter}
              onChangeDecorFilter={setDecorFilter}
              onSelectProduct={setSelectedProduct}
            />
          )}

          {activeTab === 'aprende' && (
            <ProductShowcaseView
              division="aprende"
              items={getPublicCatalog('aprende')}
              config={PUBLIC_SITE_CONFIG}
              decorFilter="todos"
              onChangeDecorFilter={setDecorFilter}
              onSelectProduct={setSelectedProduct}
              onOpenTeachingCard={() => navigate('docencia')}
            />
          )}

          {activeTab === 'docencia' && <TeachingCardView card={PUBLIC_TEACHING_CARD} />}
        </div>
      </main>

      <footer className="border-t border-black/[0.06] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#86868B] sm:flex-row sm:px-6">
          <p>
            <strong className="font-medium text-[#1D1D1F]">{PUBLIC_SITE_CONFIG.parentBrand}</strong> · Kalari
            Decor · Kalari Aprende — {PUBLIC_SITE_CONFIG.address}, San Ramón
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => navigate('elixia')} className="hover:text-[#1D1D1F]">
              Elixia & Kalari
            </button>
            <button type="button" onClick={() => navigate('decor', 'todos')} className="hover:text-[#1D1D1F]">
              Kalari Decor
            </button>
            <button type="button" onClick={() => navigate('aprende')} className="hover:text-[#1D1D1F]">
              Kalari Aprende
            </button>
            <button type="button" onClick={() => navigate('docencia')} className="hover:text-[#1D1D1F]">
              Docencia
            </button>
          </div>
        </div>
      </footer>

      <ProductModal
        item={selectedProduct}
        config={PUBLIC_SITE_CONFIG}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

export default App;
