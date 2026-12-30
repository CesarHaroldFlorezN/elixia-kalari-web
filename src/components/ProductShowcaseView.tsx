import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  Armchair,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Flower2,
  Gift,
  IdCard,
  Lightbulb,
  Package,
  Shirt,
  Sparkles,
} from 'lucide-react';
import type { BrandDivision, DecorSubcategory, PublicCatalogItem, PublicSiteConfig } from '../types';
import { DIVISION_STYLES } from '../config/siteConfig';
import { buildWhatsappUrl, formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductShowcaseViewProps {
  division: BrandDivision;
  items: PublicCatalogItem[];
  config: PublicSiteConfig;
  decorFilter: DecorSubcategory;
  onChangeDecorFilter: (sub: DecorSubcategory) => void;
  onSelectProduct: (item: PublicCatalogItem, photoIdx?: number) => void;
  onOpenTeachingCard?: () => void;
}

const DECOR_SEGMENTS: { id: DecorSubcategory; label: string; icon: typeof Sparkles; hideWhenEmpty?: boolean }[] = [
  { id: 'todos', label: 'Todo', icon: Sparkles },
  { id: 'flores-plantas', label: 'Arreglos de Piso', icon: Flower2 },
  { id: 'paquetes-eventos', label: 'Sets / Eventos', icon: Gift, hideWhenEmpty: true },
  { id: 'insumos', label: 'Individual / Insumos', icon: Package },
  { id: 'madera', label: 'Artículos de Madera', icon: Armchair },
  { id: 'iluminacion', label: 'Electricidad y Luces', icon: Lightbulb },
  { id: 'disfraces', label: 'Disfraces', icon: Shirt },
];

export function ProductShowcaseView({
  division,
  items,
  config,
  decorFilter,
  onChangeDecorFilter,
  onSelectProduct,
  onOpenTeachingCard,
}: ProductShowcaseViewProps) {
  const style = DIVISION_STYLES[division];
  const segContainerRef = useRef<HTMLDivElement | null>(null);
  const segBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardPhotoIdxRef = useRef<Record<string, number>>({});
  const [segPill, setSegPill] = useState({ x: 0, y: 0, width: 0, height: 0, visible: false });

  const visibleItems =
    division === 'decor' && decorFilter !== 'todos'
      ? items.filter((i) => i.subcategory === decorFilter)
      : items;

  useLayoutEffect(() => {
    if (division !== 'decor') return;
    const syncPill = () => {
      const container = segContainerRef.current;
      const btn = segBtnRefs.current[decorFilter];
      if (!container || !btn) {
        setSegPill((p) => ({ ...p, visible: false }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      setSegPill({
        x: bRect.left - cRect.left,
        y: bRect.top - cRect.top,
        width: bRect.width,
        height: bRect.height,
        visible: true,
      });
    };
    syncPill();
    window.addEventListener('resize', syncPill);
    return () => window.removeEventListener('resize', syncPill);
  }, [division, decorFilter]);

  const handleQuickWhatsapp = (e: React.MouseEvent, item: PublicCatalogItem) => {
    e.stopPropagation();
    const isClassOrService = division === 'aprende' || item.stockAvailable === null;
    const msg = isClassOrService
      ? `Hola ${style.name}, quisiera consultar horarios, modalidad y disponibilidad para *${item.name}* (${formatPEN(item.price)}).`
      : `Hola ${style.name}, deseo consultar por *${item.name}* (${formatPEN(item.price)}).`;
    window.open(buildWhatsappUrl(config.whatsappNumber, msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white pb-24">
      {/* Hero minimalista de división con entrada en máscara */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24 sm:pb-16">
        <p
          className="headline-mask text-xs font-semibold tracking-[0.2em] uppercase"
          style={{ color: style.accentHex }}
        >
          <span style={{ '--delay': '30ms' } as CSSProperties}>{style.eyebrow}</span>
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-6xl">
          <span className="headline-mask">
            <span style={{ '--delay': '100ms' } as CSSProperties}>{style.name}.</span>
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-xl">
          {style.description}
        </p>

        {/* Selector segmentado estilo iOS con pill deslizante a 60fps */}
        {division === 'decor' && (
          <div className="mt-9 flex justify-center">
            <div
              ref={segContainerRef}
              className="relative inline-flex flex-wrap justify-center gap-1 rounded-3xl bg-[#F5F5F7] p-1.5 sm:rounded-full"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-full bg-white shadow-sm transition-[transform,opacity] duration-300 will-change-transform"
                style={{
                  width: `${segPill.width}px`,
                  height: `${segPill.height}px`,
                  transform: `translate3d(${segPill.x}px, ${segPill.y}px, 0)`,
                  opacity: segPill.visible ? 1 : 0,
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              {DECOR_SEGMENTS.filter(
                (seg) => !seg.hideWhenEmpty || items.some((i) => i.subcategory === seg.id),
              ).map((seg) => {
                const Icon = seg.icon;
                const active = decorFilter === seg.id;
                return (
                  <button
                    key={seg.id}
                    ref={(el) => {
                      segBtnRefs.current[seg.id] = el;
                    }}
                    type="button"
                    onClick={() => onChangeDecorFilter(seg.id)}
                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 ${
                      active ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {seg.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Acceso discreto a Tarjeta Digital de Docencia en Kalari Aprende */}
        {division === 'aprende' && onOpenTeachingCard && (
          <div className="mt-8">
            <button
              type="button"
              onClick={onOpenTeachingCard}
              className="cta-shimmer inline-flex items-center gap-2 rounded-full bg-[#1D3557] px-5 py-2.5 text-xs font-semibold text-white transition-transform duration-300 hover:scale-[1.03]"
            >
              <IdCard className="h-4 w-4 text-[#F3DDA8]" />
              Ver Tarjeta Digital del Docente
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Grid vitrina de fotos grandes con entrada escalonada por filtro + spotlight */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          key={`${division}-${decorFilter}`}
          className="grid gap-7 md:grid-cols-2 lg:grid-cols-3"
        >
          {visibleItems.map((item, idx) => (
            <article
              key={item.id}
              onClick={() => onSelectProduct(item, cardPhotoIdxRef.current[item.id] ?? 0)}
              style={{ '--stagger': `${Math.min(idx, 6) * 45}ms` } as CSSProperties}
              className="product-card card-filter-enter group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-black/[0.05] bg-[#F5F5F7] shadow-xs"
            >
              <div>
                <ProductVisual
                  item={item}
                  className="aspect-[4/3] w-full"
                  interactiveGallery
                  priority={idx < 3}
                  onActiveIndexChange={(pIdx) => {
                    cardPhotoIdxRef.current[item.id] = pIdx;
                  }}
                />

                <div className="relative z-10 p-6 pb-4">
                  {/* Disponibilidad / stock claro */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#424245]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          item.status === 'Disponible'
                            ? 'bg-emerald-500'
                            : item.status === 'Bajo pedido'
                              ? 'bg-amber-500'
                              : 'bg-[#86868B]'
                        }`}
                      />
                      {item.stockAvailable !== null && item.stockAvailable > 0
                        ? `${item.stockAvailable} ${item.stockAvailable === 1 ? 'disponible' : 'disponibles'} · ${item.status}`
                        : item.stockLabel || item.status}
                    </span>
                    {item.accentTag && (
                      <span className="text-[10px] font-semibold tracking-wider text-[#86868B] uppercase">
                        {item.accentTag}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-2">
                    <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                      {item.name}
                    </h2>
                    <span className="bento-arrow mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-2xs group-hover:bg-[#1D1D1F] group-hover:text-white">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">{item.subtitle}</p>
                </div>
              </div>

              {/* Pie limpio con precio y acciones */}
              <div className="relative z-10 flex items-center justify-between border-t border-black/[0.06] px-6 py-4">
                <div>
                  <span className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
                    {formatPEN(item.price)}
                  </span>
                  {item.priceNote && (
                    <span className="ml-1.5 text-[11px] text-[#86868B]">{item.priceNote}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => handleQuickWhatsapp(e, item)}
                  className="cta-shimmer inline-flex items-center gap-1 rounded-full bg-[#1D1D1F] px-3.5 py-1.5 text-xs font-medium text-white transition-transform duration-300 hover:scale-[1.04] hover:bg-black"
                >
                  {division === 'aprende' ? 'Horarios' : item.stockAvailable === null ? 'Consultar' : 'Pedir'}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
