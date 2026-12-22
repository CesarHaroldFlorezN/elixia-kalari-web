import { useEffect, useState } from 'react';
import type {
  DecorSubcategory,
  PublicCatalogItem,
  PublicSiteConfig,
  PublicTab,
  PublicTeachingCard,
} from './types';
import { PUBLIC_SITE_CONFIG, PUBLIC_TEACHING_CARD } from './config/siteConfig';
import {
  fetchLivePublicCatalog,
  fetchLivePublicSiteInfo,
  getFallbackCatalog,
} from './services/catalogService';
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
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const handleOpenProduct = (item: PublicCatalogItem, photoIdx = 0) => {
    setSelectedPhotoIndex(photoIdx);
    setSelectedProduct(item);
  };

  // Render instantáneo con fallback estático + actualización en vivo desde Supabase (solo lectura)
  const [catalog, setCatalog] = useState<PublicCatalogItem[]>(() => getFallbackCatalog());
  const [siteConfig, setSiteConfig] = useState<PublicSiteConfig>(PUBLIC_SITE_CONFIG);
  const [teachingCard, setTeachingCard] = useState<PublicTeachingCard>(PUBLIC_TEACHING_CARD);

  useEffect(() => {
    let active = true;
    fetchLivePublicCatalog().then((res) => {
      if (active) setCatalog(res.items);
    });
    fetchLivePublicSiteInfo().then((info) => {
      if (active) {
        setSiteConfig(info.siteConfig);
        setTeachingCard(info.teachingCard);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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

  const featuredItems = [
    catalog.find((i) => i.id === 'kd-lirios-7'),
    catalog.find((i) => i.id === 'kd-madera-600'),
    catalog.find((i) => i.id === 'ek-noni'),
  ].filter((x): x is PublicCatalogItem => Boolean(x));

  const byDivision = (div: 'elixia' | 'decor' | 'aprende') =>
    catalog.filter((i) => i.division === div);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1D1D1F]">
      <Navbar activeTab={activeTab} onSelectTab={(tab) => navigate(tab)} config={siteConfig} />

      <main className="flex-1">
        <div key={activeTab} className="view-enter">
          {activeTab === 'inicio' && (
            <HomeView
              config={siteConfig}
              featuredItems={featuredItems}
              onNavigate={navigate}
              onSelectProduct={handleOpenProduct}
            />
          )}

          {activeTab === 'elixia' && (
            <ProductShowcaseView
              division="elixia"
              items={byDivision('elixia')}
              config={siteConfig}
              decorFilter="todos"
              onChangeDecorFilter={setDecorFilter}
              onSelectProduct={handleOpenProduct}
            />
          )}

          {activeTab === 'decor' && (
            <ProductShowcaseView
              division="decor"
              items={byDivision('decor')}
              config={siteConfig}
              decorFilter={decorFilter}
              onChangeDecorFilter={setDecorFilter}
              onSelectProduct={handleOpenProduct}
            />
          )}

          {activeTab === 'aprende' && (
            <ProductShowcaseView
              division="aprende"
              items={byDivision('aprende')}
              config={siteConfig}
              decorFilter="todos"
              onChangeDecorFilter={setDecorFilter}
              onSelectProduct={handleOpenProduct}
              onOpenTeachingCard={() => navigate('docencia')}
            />
          )}

          {activeTab === 'docencia' && <TeachingCardView card={teachingCard} />}
        </div>
      </main>

      <footer className="border-t border-black/[0.06] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#86868B] sm:flex-row sm:px-6">
          <p>
            <strong className="font-medium text-[#1D1D1F]">{siteConfig.parentBrand}</strong> · Kalari
            Decor · Kalari Aprende — {siteConfig.address}, San Ramón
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
        initialPhotoIndex={selectedPhotoIndex}
        config={siteConfig}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

export default App;
