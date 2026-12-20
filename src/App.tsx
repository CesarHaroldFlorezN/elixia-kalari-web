import { useEffect, useState } from 'react';
import type {
  ActiveTab,
  BrandDivision,
  BusinessConfig,
  CatalogItem,
  PresaleOrder,
  TeachingCardConfig,
} from './types';
import {
  DEFAULT_BUSINESS_CONFIG,
  DEFAULT_TEACHING_CARD,
  DIVISION_META,
  STORAGE_KEYS,
} from './config/siteConfig';
import { createSampleLiriosOrder } from './data/catalog';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogDivisionView } from './components/CatalogDivisionView';
import { OrderBuilderView } from './components/OrderBuilderView';
import { TeachingCardView } from './components/TeachingCardView';
import { ConfigView } from './components/ConfigView';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function loadArrayFromStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function tabFromHash(): ActiveTab {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'tarjeta-docencia' || hash === 'tarjeta') return 'tarjeta';
  if (hash === 'pedidos' || hash === 'ordenes') return 'pedidos';
  if (hash === 'decor' || hash === 'kalari-decor') return 'decor';
  if (hash === 'aprende' || hash === 'kalari-aprende') return 'aprende';
  if (hash === 'elixia' || hash === 'bienestar') return 'elixia';
  if (hash === 'config' || hash === 'configuracion') return 'config';
  return 'inicio';
}

function buildNextOrderNumber(division: BrandDivision, existing: PresaleOrder[]): string {
  const prefix = DIVISION_META[division].prefix;
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`);
  let maxSeq = 0;
  existing.forEach((o) => {
    const m = o.orderNumber.match(pattern);
    if (m) {
      maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
    }
  });
  return `${prefix}-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(tabFromHash);
  const [config, setConfig] = useState<BusinessConfig>(() =>
    loadFromStorage(STORAGE_KEYS.businessConfig, DEFAULT_BUSINESS_CONFIG),
  );
  const [teachingCard, setTeachingCard] = useState<TeachingCardConfig>(() =>
    loadFromStorage(STORAGE_KEYS.teachingCard, DEFAULT_TEACHING_CARD),
  );
  const [orders, setOrders] = useState<PresaleOrder[]>(() =>
    loadArrayFromStorage(STORAGE_KEYS.orders, [createSampleLiriosOrder()]),
  );
  const [orderDraft, setOrderDraft] = useState<PresaleOrder>(() => createSampleLiriosOrder());

  // Sincronización con hash para compartir enlaces directos (#tarjeta-docencia, #decor, #pedidos)
  useEffect(() => {
    const onHashChange = () => setActiveTab(tabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    const hashMap: Record<ActiveTab, string> = {
      inicio: '#inicio',
      elixia: '#elixia',
      decor: '#decor',
      aprende: '#aprende',
      pedidos: '#pedidos',
      tarjeta: '#tarjeta-docencia',
      config: '#config',
    };
    window.history.replaceState(null, '', hashMap[tab]);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.businessConfig, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.teachingCard, JSON.stringify(teachingCard));
  }, [teachingCard]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  const pendingConfigCount = [
    config.whatsappNumber,
    config.ruc,
    config.instagram,
    config.tiktok,
    config.facebook,
  ].filter((v) => !v.trim()).length;

  const handleSaveOrder = (order: PresaleOrder) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === order.id);
      if (exists) {
        return prev.map((o) => (o.id === order.id ? order : o));
      }
      return [order, ...prev];
    });
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleCreateNewOrder = (division: BrandDivision = 'decor') => {
    const today = new Date().toISOString().slice(0, 10);
    setOrderDraft({
      id: `order-${Date.now()}`,
      orderNumber: buildNextOrderNumber(division, orders),
      division,
      issueDate: today,
      deliveryDate: '',
      deliveryTime: '',
      deliveryMode:
        division === 'aprende' ? 'Virtual / Online' : 'Recojo en local (Jr. Pardo 330)',
      customerName: '',
      customerDoc: '',
      customerPhone: '',
      items: [
        {
          id: `item-${Date.now()}`,
          name: '',
          specifications: '',
          quantity: 1,
          unitPrice: 0,
        },
      ],
      excludesList: [
        'No incluye flores adicionales de otras especies (ej. girasoles) ni regalos no especificados.',
        'El adelanto separa materiales e inicia elaboración; no es reembolsable una vez iniciado el trabajo.',
      ],
      customNotes: '',
      depositAmount: 0,
      depositDate: today,
      paymentMethod: 'Yape',
      operationRef: '',
      status: 'Adelanto recibido',
      sunatDocType: 'Pendiente emitir en SUNAT SOL',
      sunatDocNumber: '',
      createdAt: new Date().toISOString(),
    });
  };

  const handleAddCatalogItemToOrder = (item: CatalogItem) => {
    const today = new Date().toISOString().slice(0, 10);
    setOrderDraft({
      id: `order-${Date.now()}`,
      orderNumber: buildNextOrderNumber(item.division, orders),
      division: item.division,
      issueDate: today,
      deliveryDate: '',
      deliveryTime: 'Por coordinar',
      deliveryMode:
        item.division === 'aprende'
          ? 'Virtual / Online'
          : 'Recojo en local (Jr. Pardo 330)',
      customerName: '',
      customerDoc: '',
      customerPhone: '',
      items: [
        {
          id: `line-${Date.now()}`,
          name: item.name,
          specifications: item.includes.join(' · '),
          quantity: 1,
          unitPrice: item.price,
        },
      ],
      excludesList: [...item.excludes],
      customNotes: '',
      depositAmount: Math.round(item.price * 0.5 * 100) / 100,
      depositDate: today,
      paymentMethod: 'Yape',
      operationRef: '',
      status: 'Adelanto recibido',
      sunatDocType: 'Pendiente emitir en SUNAT SOL',
      sunatDocNumber: '',
      createdAt: new Date().toISOString(),
    });
    navigate('pedidos');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={navigate}
        config={config}
        pendingConfigCount={pendingConfigCount}
      />

      <main className="flex-1">
        {activeTab === 'inicio' && (
          <HomeView
            config={config}
            onNavigate={navigate}
            onLoadSampleOrder={() => {
              setOrderDraft(createSampleLiriosOrder());
              navigate('pedidos');
            }}
            ordersCount={orders.length}
          />
        )}

        {activeTab === 'elixia' && (
          <CatalogDivisionView
            division="elixia"
            config={config}
            onAddToOrder={handleAddCatalogItemToOrder}
          />
        )}

        {activeTab === 'decor' && (
          <CatalogDivisionView
            division="decor"
            config={config}
            onAddToOrder={handleAddCatalogItemToOrder}
          />
        )}

        {activeTab === 'aprende' && (
          <CatalogDivisionView
            division="aprende"
            config={config}
            onAddToOrder={handleAddCatalogItemToOrder}
            onOpenTeachingCard={() => navigate('tarjeta')}
          />
        )}

        {activeTab === 'pedidos' && (
          <OrderBuilderView
            config={config}
            draft={orderDraft}
            onChangeDraft={setOrderDraft}
            orders={orders}
            onSaveOrder={handleSaveOrder}
            onDeleteOrder={handleDeleteOrder}
            onCreateNewOrder={handleCreateNewOrder}
          />
        )}

        {activeTab === 'tarjeta' && (
          <TeachingCardView card={teachingCard} onChangeCard={setTeachingCard} />
        )}

        {activeTab === 'config' && <ConfigView config={config} onChangeConfig={setConfig} />}
      </main>

      <footer className="no-print border-t border-[#E5DFD3] bg-[#F4EFE6]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#5C615D] sm:flex-row sm:px-6">
          <div>
            <strong className="font-serif-editorial text-sm text-[#1C3A2E]">{config.parentBrand}</strong> ·{' '}
            Kalari Decor · Kalari Aprende — {config.address}, {config.city}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigate('pedidos')} className="hover:text-[#1C3A2E]">
              Órdenes PDF
            </button>
            <button type="button" onClick={() => navigate('tarjeta')} className="hover:text-[#1C3A2E]">
              Tarjeta Docencia
            </button>
            <button type="button" onClick={() => navigate('config')} className="hover:text-[#1C3A2E]">
              Configuración
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
