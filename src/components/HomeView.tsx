import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  Armchair,
  ArrowRight,
  Clock,
  Flower2,
  GraduationCap,
  Leaf,
  Lightbulb,
  MapPin,
  Package,
  Pause,
  Play,
  Shirt,
} from 'lucide-react';
import type { DecorSubcategory, PublicCatalogItem, PublicSiteConfig, PublicTab } from '../types';
import { handleSpotlightMove, useScrollReveal } from '../hooks/useMotionEffects';
import { formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HomeViewProps {
  config: PublicSiteConfig;
  featuredItems: PublicCatalogItem[];
  onNavigate: (tab: PublicTab, decorSub?: DecorSubcategory) => void;
  onSelectProduct: (item: PublicCatalogItem, photoIdx?: number) => void;
}

const MARQUEE_TAGS = [
  'Flores y Plantas Gigantes',
  'Sillas, Bancas y Columpios de Madera',
  'Decoraciones con Iluminación LED',
  'Alquiler de Disfraces',
  'Venta de Insumos',
  'Elixia & Kalari · Zumo de Noni',
  'Kalari Aprende · Clases y Talleres',
  'Jr. Pardo 330 · San Ramón',
];

export function HomeView({
  config,
  featuredItems,
  onNavigate,
  onSelectProduct,
}: HomeViewProps) {
  const [marqueePaused, setMarqueePaused] = useState(false);
  const featuredPhotoIdxRef = useRef<Record<string, number>>({});

  useScrollReveal('home');

  const serviceDirectory: {
    title: string;
    brand: string;
    subtitle: string;
    icon: typeof Flower2;
    action: () => void;
    accent: string;
    glow: string;
  }[] = [
    {
      title: 'Arreglos de Piso Gigantes',
      brand: 'Kalari Decor',
      subtitle: 'Arreglos de piso artesanales de lirios, girasoles, rosas, magnolias y follaje escénico.',
      icon: Flower2,
      action: () => onNavigate('decor', 'flores-plantas'),
      accent: '#8E3E35',
      glow: 'rgba(142, 62, 53, 0.13)',
    },
    {
      title: 'Artículos de Madera',
      brand: 'Kalari Decor',
      subtitle: 'Sillas, bancas, columpios y mobiliario decorativo llamativo en madera.',
      icon: Armchair,
      action: () => onNavigate('decor', 'madera'),
      accent: '#7C4D2B',
      glow: 'rgba(124, 77, 43, 0.14)',
    },
    {
      title: 'Decoración con Electricidad',
      brand: 'Kalari Decor',
      subtitle: 'Arreglos, estructuras y piezas decorativas con iluminación LED.',
      icon: Lightbulb,
      action: () => onNavigate('decor', 'iluminacion'),
      accent: '#B0832C',
      glow: 'rgba(198, 155, 75, 0.18)',
    },
    {
      title: 'Alquiler de Disfraces',
      brand: 'Kalari Decor',
      subtitle: 'Modelos infantiles y adultos revisados, limpios y con reserva.',
      icon: Shirt,
      action: () => onNavigate('decor', 'disfraces'),
      accent: '#9A3B4B',
      glow: 'rgba(154, 59, 75, 0.13)',
    },
    {
      title: 'Individual e Insumos',
      brand: 'Kalari Decor',
      subtitle: 'Lirios, rosas, hortensias y girasoles sueltos (unidad o docena), bases y follaje.',
      icon: Package,
      action: () => onNavigate('decor', 'insumos'),
      accent: '#5B5549',
      glow: 'rgba(91, 85, 73, 0.13)',
    },
    {
      title: 'Bienestar y Zumo de Noni',
      brand: 'Elixia & Kalari',
      subtitle: 'Zumo de noni artesanal y línea natural «Vuelve a nacer».',
      icon: Leaf,
      action: () => onNavigate('elixia'),
      accent: '#1C3A2E',
      glow: 'rgba(28, 58, 46, 0.14)',
    },
    {
      title: 'Clases y Talleres',
      brand: 'Kalari Aprende',
      subtitle: 'Excel, datos, finanzas, sistemas y talleres de flores gigantes.',
      icon: GraduationCap,
      action: () => onNavigate('aprende'),
      accent: '#1D3557',
      glow: 'rgba(29, 53, 87, 0.14)',
    },
  ];

  return (
    <div className="bg-white">
      {/* ================= HERO CINÉTICO ESTILO APPLE (OPTIMIZADO 120Hz) ================= */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-24 sm:pb-20">
        <p className="headline-mask text-xs font-semibold tracking-[0.2em] text-[#86868B] uppercase">
          <span style={{ '--delay': '30ms' } as CSSProperties}>
            {config.address} · San Ramón, Chanchamayo
          </span>
        </p>

        <h1 className="mt-4 text-5xl leading-[1.04] font-semibold tracking-tight text-[#1D1D1F] sm:text-7xl">
          <span className="headline-mask">
            <span style={{ '--delay': '100ms' } as CSSProperties}>{config.parentBrand}.</span>
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed font-normal text-[#6E6E73] sm:text-2xl">
          <span className="headline-mask">
            <span style={{ '--delay': '180ms' } as CSSProperties}>
              Bienestar natural, decoración de gran formato y aprendizaje práctico.{' '}
              <strong className="font-medium text-[#1D1D1F]">Simple, claro y hecho con detalle.</strong>
            </span>
          </span>
        </p>

        <div
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          style={{ animation: 'viewSmoothIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) 180ms both' }}
        >
          <button
            type="button"
            onClick={() => onNavigate('decor', 'todos')}
            className="cta-shimmer inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-7 py-3.5 text-sm font-medium text-white shadow-sm transition-transform duration-300 hover:scale-[1.03] hover:bg-black"
          >
            Explorar Kalari Decor
            <ArrowRight className="h-4 w-4" />
          </button>
          <a
            href="#catalogo-marcas"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-7 py-3.5 text-sm font-medium text-[#1D1D1F] transition-colors duration-200 hover:bg-[#E8E8ED]"
          >
            Ver nuestras 3 marcas
          </a>
        </div>
      </section>

      {/* ================= BENTO GRID LIGERO A 120FPS (CERO BLUR PESADO) ================= */}
      <section id="catalogo-marcas" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-6 md:grid-cols-12">
          {/* Tarjeta protagonista oscura: Kalari Decor */}
          <button
            type="button"
            onClick={() => onNavigate('decor', 'todos')}
            onMouseMove={handleSpotlightMove}
            style={{ '--glow': 'rgba(243, 221, 168, 0.14)' } as CSSProperties}
            className="hero-stage bento-card group relative flex min-h-[360px] w-full flex-col justify-between rounded-[32px] bg-[#141416] p-8 text-left text-white shadow-lg sm:p-11 md:col-span-12"
          >
            <div className="stage-sheen" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 82% 28%, rgba(169,85,74,0.38) 0%, transparent 45%), radial-gradient(circle at 18% 92%, rgba(198,155,75,0.28) 0%, transparent 40%)',
              }}
            />

            <div className="relative z-10 flex w-full items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/14 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#F3DDA8] uppercase">
                  Kalari Decor
                </span>
                <span className="text-xs text-white/75">
                  Flores Gigantes · Madera · Electricidad LED · Disfraces · Insumos
                </span>
              </div>
              <span className="bento-arrow flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white group-hover:bg-[#F3DDA8] group-hover:text-[#141416]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>

            <div className="relative z-10 mt-12 max-w-2xl">
              <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
                Decoración artesanal que transforma cualquier espacio.
              </h2>
              <p className="mt-3 text-sm text-white/75 sm:text-base">
                Flores y plantas gigantes, sillas y columpios de madera, decoraciones con luces LED, alquiler
                de disfraces e insumos listos para crear.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#F3DDA8]">
                Entrar al catálogo de Kalari Decor
              </span>
            </div>
          </button>

          {/* Tarjeta 2: Elixia & Kalari */}
          <button
            type="button"
            onClick={() => onNavigate('elixia')}
            onMouseMove={handleSpotlightMove}
            style={
              {
                '--glow': 'rgba(28, 58, 46, 0.13)',
                '--stagger': '50ms',
              } as CSSProperties
            }
            className="bento-card reveal-item group flex min-h-[310px] flex-col justify-between rounded-[32px] border border-black/[0.04] bg-[#F2F6F3] p-8 text-left sm:p-10 md:col-span-6"
          >
            <div className="relative z-10 flex w-full items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3A2E]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#1C3A2E] uppercase">
                <Leaf className="h-3.5 w-3.5" />
                Elixia & Kalari
              </span>
              <span className="bento-arrow flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#1C3A2E] shadow-2xs group-hover:bg-[#1C3A2E] group-hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <h2 className="font-editorial text-4xl font-semibold tracking-tight text-[#1C3A2E] sm:text-5xl">
                «{config.slogan}»
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#42524A]">
                Zumo de noni artesanal y nuestra línea natural de bienestar, creados con cuidado y pureza.
              </p>
              <span className="mt-7 inline-block text-sm font-semibold text-[#1C3A2E]">
                Explorar bienestar
              </span>
            </div>
          </button>

          {/* Tarjeta 3: Kalari Aprende */}
          <button
            type="button"
            onClick={() => onNavigate('aprende')}
            onMouseMove={handleSpotlightMove}
            style={
              {
                '--glow': 'rgba(29, 53, 87, 0.13)',
                '--stagger': '120ms',
              } as CSSProperties
            }
            className="bento-card reveal-item group flex min-h-[310px] flex-col justify-between rounded-[32px] border border-black/[0.04] bg-[#F2F5FA] p-8 text-left sm:p-10 md:col-span-6"
          >
            <div className="relative z-10 flex w-full items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3557]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#1D3557] uppercase">
                <GraduationCap className="h-3.5 w-3.5" />
                Kalari Aprende
              </span>
              <span className="bento-arrow flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#1D3557] shadow-2xs group-hover:bg-[#1D3557] group-hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <h2 className="text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                Clases y talleres prácticos.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#525D6D]">
                Asesoría en Excel, Power BI, Finanzas y Sistemas, además de talleres presenciales de flores gigantes.
              </p>
              <span className="mt-7 inline-block text-sm font-semibold text-[#1D3557]">
                Explorar cursos y talleres
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* ================= MARQUESINA INFINITA LIGERA (DEGRADADOS ESTÁTICOS SIN MASK) ================= */}
      <section className="border-y border-black/[0.06] bg-white py-5">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 sm:px-6">
          <div className={`marquee-wrap flex-1 ${marqueePaused ? 'is-paused' : ''}`}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent"
            />
            <div className="marquee-track">
              {[0, 1].map((copyIdx) => (
                <div
                  key={copyIdx}
                  aria-hidden={copyIdx === 1}
                  className="flex shrink-0 items-center gap-6 pr-6"
                >
                  {MARQUEE_TAGS.map((tag) => (
                    <span
                      key={`${copyIdx}-${tag}`}
                      className="inline-flex items-center gap-6 text-xs font-medium tracking-wide text-[#5C5C60] whitespace-nowrap"
                    >
                      <span>{tag}</span>
                      <span className="h-1 w-1 rounded-full bg-[#C69B4B]" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-label={marqueePaused ? 'Reanudar cinta informativa' : 'Pausar cinta informativa'}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 bg-[#F5F5F7] text-[#424245] transition-colors hover:bg-[#1D1D1F] hover:text-white"
          >
            {marqueePaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        </div>
      </section>

      {/* ================= DIRECTORIO CLARO DE SERVICIOS ================= */}
      <section className="bg-[#F5F5F7] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="reveal-item max-w-xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#86868B] uppercase">
              Catálogos y servicios
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
              Elige exactamente lo que buscas.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {serviceDirectory.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.title}
                  type="button"
                  onClick={svc.action}
                  onMouseMove={handleSpotlightMove}
                  style={
                    {
                      '--glow': svc.glow,
                      '--stagger': `${idx * 55}ms`,
                    } as CSSProperties
                  }
                  className="bento-card reveal-item group flex flex-col justify-between rounded-[24px] border border-black/[0.04] bg-white p-6 text-left shadow-2xs"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5F5F7] transition-colors duration-200 group-hover:bg-[#1D1D1F] group-hover:text-white"
                        style={{ color: svc.accent }}
                      >
                        <Icon className="h-5 w-5 stroke-[1.75]" />
                      </div>
                      <span className="bento-arrow flex h-7 w-7 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] group-hover:bg-[#1D1D1F] group-hover:text-white">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <p className="mt-4 text-[10px] font-semibold tracking-wider text-[#86868B] uppercase">
                      {svc.brand}
                    </p>
                    <h3 className="mt-1 text-base font-semibold tracking-tight text-[#1D1D1F]">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#6E6E73]">{svc.subtitle}</p>
                  </div>

                  <span className="relative z-10 mt-5 text-xs font-semibold text-[#1D1D1F]">
                    Explorar
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= VITRINA DESTACADA CON STOCK VISIBLE ================= */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="reveal-item flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[#86868B] uppercase">
              Destacados con disponibilidad
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
              Transparencia desde el primer vistazo.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('decor', 'todos')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D1D1F] transition-opacity hover:opacity-70"
          >
            Ver todo Kalari Decor
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item, idx) => (
            <article
              key={item.id}
              onClick={() => onSelectProduct(item, featuredPhotoIdxRef.current[item.id] ?? 0)}
              style={{ '--stagger': `${idx * 65}ms` } as CSSProperties}
              className="product-card reveal-item group cursor-pointer overflow-hidden rounded-[28px] border border-black/[0.05] bg-[#F5F5F7] text-left shadow-xs"
            >
              <ProductVisual
                item={item}
                className="aspect-[4/5] w-full"
                interactiveGallery
                onActiveIndexChange={(pIdx) => {
                  featuredPhotoIdxRef.current[item.id] = pIdx;
                }}
              />
              <div className="relative z-10 p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#424245]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        item.status === 'Disponible' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {item.stockAvailable !== null && item.stockAvailable > 0
                      ? `${item.stockAvailable} ${item.stockAvailable === 1 ? 'disponible' : 'disponibles'}`
                      : item.stockLabel}
                  </span>
                  <span className="text-sm font-semibold text-[#1D1D1F]">{formatPEN(item.price)}</span>
                </div>
                <div className="mt-2.5 flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
                    {item.name}
                  </h3>
                  <span className="bento-arrow mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-2xs group-hover:bg-[#1D1D1F] group-hover:text-white">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6E6E73]">{item.subtitle}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================= VISÍTANOS ================= */}
      <section id="visitanos" className="border-t border-black/[0.06] bg-[#F5F5F7] py-20">
        <div className="reveal-item mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#86868B] uppercase">
            Tienda física y atención
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
            {config.address}, San Ramón.
          </h2>
          <p className="mt-2 text-sm text-[#6E6E73]">{config.city}</p>

          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-6 rounded-full bg-white px-7 py-4 text-xs font-medium text-[#424245] shadow-2xs">
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1D1D1F]" />
              {config.schedule}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#1D1D1F]" />
              Recojo de pedidos, mobiliario, alquileres, insumos y clases
            </span>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-2 text-xs text-[#6E6E73]">
            <span className="rounded-full bg-white px-4 py-1.5">
              WhatsApp: {config.whatsappNumber ? config.whatsappDisplay : 'Próximamente'}
            </span>
            <span className="rounded-full bg-white px-4 py-1.5">
              Instagram: {config.instagram || 'Próximamente'}
            </span>
            <span className="rounded-full bg-white px-4 py-1.5">
              TikTok: {config.tiktok || 'Próximamente'}
            </span>
            <span className="rounded-full bg-white px-4 py-1.5">
              Facebook: {config.facebook || 'Próximamente'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
