import {
  ArrowRight,
  ChevronRight,
  Clock,
  Flower2,
  GraduationCap,
  Leaf,
  MapPin,
  Package,
  Shirt,
} from 'lucide-react';
import type { DecorSubcategory, PublicCatalogItem, PublicSiteConfig, PublicTab } from '../types';
import { formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HomeViewProps {
  config: PublicSiteConfig;
  featuredItems: PublicCatalogItem[];
  onNavigate: (tab: PublicTab, decorSub?: DecorSubcategory) => void;
  onSelectProduct: (item: PublicCatalogItem) => void;
}

export function HomeView({
  config,
  featuredItems,
  onNavigate,
  onSelectProduct,
}: HomeViewProps) {
  const serviceDirectory: {
    title: string;
    brand: string;
    subtitle: string;
    icon: typeof Flower2;
    action: () => void;
    accent: string;
  }[] = [
    {
      title: 'Flores y Plantas Gigantes',
      brand: 'Kalari Decor',
      subtitle: 'Paquetes artesanales de lirios, girasoles y follaje escénico.',
      icon: Flower2,
      action: () => onNavigate('decor', 'flores-plantas'),
      accent: '#8E3E35',
    },
    {
      title: 'Alquiler de Disfraces',
      brand: 'Kalari Decor',
      subtitle: 'Modelos infantiles y adultos revisados, limpios y con reserva.',
      icon: Shirt,
      action: () => onNavigate('decor', 'disfraces'),
      accent: '#9A6324',
    },
    {
      title: 'Insumos y Materiales',
      brand: 'Kalari Decor',
      subtitle: 'Kits, tallos, bases y suministros para flores gigantes y manualidades.',
      icon: Package,
      action: () => onNavigate('decor', 'insumos'),
      accent: '#5B5549',
    },
    {
      title: 'Bienestar y Zumo de Noni',
      brand: 'Elixia & Kalari',
      subtitle: 'Zumo de noni artesanal y línea natural «Vuelve a nacer».',
      icon: Leaf,
      action: () => onNavigate('elixia'),
      accent: '#1C3A2E',
    },
    {
      title: 'Clases y Talleres',
      brand: 'Kalari Aprende',
      subtitle: 'Excel, datos, finanzas, sistemas y talleres de flores gigantes.',
      icon: GraduationCap,
      action: () => onNavigate('aprende'),
      accent: '#1D3557',
    },
  ];

  return (
    <div className="bg-white">
      {/* ================= HERO EDITORIAL ESTILO APPLE ================= */}
      <section className="mx-auto max-w-5xl px-4 pt-20 pb-16 text-center sm:px-6 sm:pt-28 sm:pb-24">
        <p className="animate-fade-up text-xs font-semibold tracking-[0.2em] text-[#86868B] uppercase">
          {config.address} · San Ramón, Chanchamayo
        </p>

        <h1 className="animate-fade-up mt-4 text-5xl leading-[1.04] font-semibold tracking-tight text-[#1D1D1F] sm:text-7xl">
          {config.parentBrand}.
        </h1>

        <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg leading-relaxed font-normal text-[#6E6E73] sm:text-2xl">
          Bienestar natural, decoración de gran formato y aprendizaje práctico.{' '}
          <span className="text-[#1D1D1F]">Simple, claro y hecho con detalle.</span>
        </p>

        <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('decor', 'todos')}
            className="inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-7 py-3.5 text-sm font-medium text-white transition-all hover:scale-[1.02] hover:bg-black"
          >
            Explorar Kalari Decor
            <ArrowRight className="h-4 w-4" />
          </button>
          <a
            href="#catalogo-marcas"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-7 py-3.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-[#E8E8ED]"
          >
            Ver nuestras 3 marcas
          </a>
        </div>
      </section>

      {/* ================= BENTO GRID — LAS 3 MARCAS CLARAMENTE SEPARADAS ================= */}
      <section id="catalogo-marcas" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="grid gap-5 md:grid-cols-12">
          {/* Tarjeta protagonista oscura: Kalari Decor */}
          <button
            type="button"
            onClick={() => onNavigate('decor', 'todos')}
            className="group relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[32px] bg-[#141416] p-8 text-left text-white transition-transform duration-500 hover:-translate-y-1 sm:p-11 md:col-span-12"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-35 transition-opacity duration-700 group-hover:opacity-50"
              style={{
                background:
                  'radial-gradient(circle at 82% 30%, #A9554A 0%, transparent 45%), radial-gradient(circle at 20% 90%, #C69B4B 0%, transparent 40%)',
              }}
            />
            <div className="relative flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/12 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#F3DDA8] uppercase backdrop-blur-md">
                Kalari Decor
              </span>
              <span className="text-xs text-white/65">
                Flores & Plantas Gigantes · Disfraces · Insumos
              </span>
            </div>

            <div className="relative mt-12 max-w-2xl">
              <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
                Decoración artesanal que transforma cualquier espacio.
              </h2>
              <p className="mt-3 text-sm text-white/75 sm:text-base">
                Paquetes de lirios y girasoles gigantes, plantas decorativas, alquiler de disfraces e insumos
                listos para crear.
              </p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#F3DDA8]">
                Ver catálogo completo de Kalari Decor
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </button>

          {/* Tarjeta 2: Elixia & Kalari */}
          <button
            type="button"
            onClick={() => onNavigate('elixia')}
            className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[32px] bg-[#F2F6F3] p-8 text-left transition-transform duration-500 hover:-translate-y-1 sm:p-10 md:col-span-6"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3A2E]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#1C3A2E] uppercase">
                <Leaf className="h-3.5 w-3.5" />
                Elixia & Kalari
              </span>
              <h2 className="font-editorial mt-5 text-4xl font-semibold tracking-tight text-[#1C3A2E] sm:text-5xl">
                «{config.slogan}»
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#42524A]">
                Zumo de noni artesanal y nuestra línea natural de bienestar, creados con cuidado y pureza.
              </p>
            </div>
            <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C3A2E]">
              Explorar bienestar
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          {/* Tarjeta 3: Kalari Aprende */}
          <button
            type="button"
            onClick={() => onNavigate('aprende')}
            className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[32px] bg-[#F2F5FA] p-8 text-left transition-transform duration-500 hover:-translate-y-1 sm:p-10 md:col-span-6"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3557]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#1D3557] uppercase">
                <GraduationCap className="h-3.5 w-3.5" />
                Kalari Aprende
              </span>
              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                Clases y talleres prácticos.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#525D6D]">
                Asesoría en Excel, Power BI, Finanzas y Sistemas, además de talleres presenciales de flores gigantes.
              </p>
            </div>
            <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D3557]">
              Explorar cursos y talleres
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </section>

      {/* ================= DIRECTORIO ULTRA-CLARO DE LOS 5 SERVICIOS ================= */}
      <section className="bg-[#F5F5F7] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#86868B] uppercase">
              Catálogos y servicios
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
              Elige exactamente lo que buscas.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {serviceDirectory.map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.title}
                  type="button"
                  onClick={svc.action}
                  className="group flex flex-col justify-between rounded-[24px] bg-white p-6 text-left shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div>
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5F5F7] transition-colors group-hover:bg-[#1D1D1F] group-hover:text-white"
                      style={{ color: svc.accent }}
                    >
                      <Icon className="h-5 w-5 stroke-[1.75]" />
                    </div>
                    <p className="mt-4 text-[10px] font-semibold tracking-wider text-[#86868B] uppercase">
                      {svc.brand}
                    </p>
                    <h3 className="mt-1 text-base font-semibold tracking-tight text-[#1D1D1F]">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#6E6E73]">{svc.subtitle}</p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#1D1D1F]">
                    Entrar
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= VITRINA DESTACADA CON STOCK VISIBLE ================= */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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
            className="inline-flex items-center gap-1 text-sm font-medium text-[#1D1D1F] hover:opacity-70"
          >
            Ver todo Kalari Decor
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item)}
              className="group overflow-hidden rounded-[28px] bg-[#F5F5F7] text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-lg"
            >
              <ProductVisual item={item} className="aspect-[4/3] w-full" />
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#424245]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        item.status === 'Disponible' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {item.stockAvailable !== null && item.stockAvailable > 0
                      ? `${item.stockAvailable} disponibles`
                      : item.stockLabel}
                  </span>
                  <span className="text-sm font-semibold text-[#1D1D1F]">{formatPEN(item.price)}</span>
                </div>
                <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-[#1D1D1F]">
                  {item.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6E6E73]">{item.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ================= VISÍTANOS ================= */}
      <section id="visitanos" className="border-t border-black/[0.06] bg-[#F5F5F7] py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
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
              Recojo de pedidos, alquileres, insumos y clases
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
