import { ArrowUpRight, ChevronRight, Flower2, IdCard, Package, Shirt, Sparkles } from 'lucide-react';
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
  onSelectProduct: (item: PublicCatalogItem) => void;
  onOpenTeachingCard?: () => void;
}

const DECOR_SEGMENTS: { id: DecorSubcategory; label: string; icon: typeof Sparkles }[] = [
  { id: 'todos', label: 'Todo', icon: Sparkles },
  { id: 'flores-plantas', label: 'Flores y Plantas Gigantes', icon: Flower2 },
  { id: 'disfraces', label: 'Alquiler de Disfraces', icon: Shirt },
  { id: 'insumos', label: 'Insumos', icon: Package },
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

  const visibleItems =
    division === 'decor' && decorFilter !== 'todos'
      ? items.filter((i) => i.subcategory === decorFilter)
      : items;

  const handleQuickWhatsapp = (e: React.MouseEvent, item: PublicCatalogItem) => {
    e.stopPropagation();
    const msg = `Hola ${style.name}, deseo consultar por *${item.name}* (${formatPEN(item.price)}).`;
    window.open(buildWhatsappUrl(config.whatsappNumber, msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white pb-24">
      {/* Hero minimalista de división */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24 sm:pb-16">
        <p
          className="text-xs font-semibold tracking-[0.2em] uppercase"
          style={{ color: style.accentHex }}
        >
          {style.eyebrow}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-6xl">
          {style.name}.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-xl">
          {style.description}
        </p>

        {/* Selector segmentado estilo iOS solo en Kalari Decor */}
        {division === 'decor' && (
          <div className="mt-9 flex justify-center">
            <div className="inline-flex flex-wrap justify-center gap-1 rounded-full bg-[#F5F5F7] p-1.5">
              {DECOR_SEGMENTS.map((seg) => {
                const Icon = seg.icon;
                const active = decorFilter === seg.id;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => onChangeDecorFilter(seg.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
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
              className="inline-flex items-center gap-2 rounded-full bg-[#F2F5FA] px-5 py-2.5 text-xs font-semibold text-[#1D3557] transition-colors hover:bg-[#E4ECF8]"
            >
              <IdCard className="h-4 w-4" />
              Ver Tarjeta Digital del Docente
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Grid vitrina de fotos grandes */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              onClick={() => onSelectProduct(item)}
              className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] bg-[#F5F5F7] transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
            >
              <div>
                <ProductVisual item={item} className="aspect-[4/3] w-full" />

                <div className="p-6 pb-4">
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
                        ? `${item.stockAvailable} disponibles · ${item.status}`
                        : item.stockLabel || item.status}
                    </span>
                    {item.accentTag && (
                      <span className="text-[10px] font-semibold tracking-wider text-[#86868B] uppercase">
                        {item.accentTag}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#1D1D1F]">
                    {item.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">{item.subtitle}</p>
                </div>
              </div>

              {/* Pie limpio con precio y acciones */}
              <div className="flex items-center justify-between border-t border-black/[0.06] px-6 py-4">
                <div>
                  <span className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
                    {formatPEN(item.price)}
                  </span>
                  {item.priceNote && (
                    <span className="ml-1.5 text-[11px] text-[#86868B]">{item.priceNote}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleQuickWhatsapp(e, item)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1D1D1F] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-black"
                  >
                    Pedir
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
