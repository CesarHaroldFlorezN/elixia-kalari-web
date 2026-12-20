import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  Flower2,
  GraduationCap,
  IdCard,
  Info,
  Leaf,
  MessageCircle,
  Package,
  Shirt,
  Sparkles,
} from 'lucide-react';
import type { BrandDivision, BusinessConfig, CatalogItem, DecorSubcategory } from '../types';
import { DIVISION_META } from '../config/siteConfig';
import { CATALOG_ITEMS } from '../data/catalog';
import { buildWhatsappUrl, formatPEN } from '../utils/format';
import { BrandMark } from './BrandMark';

interface CatalogDivisionViewProps {
  division: BrandDivision;
  config: BusinessConfig;
  onAddToOrder: (item: CatalogItem) => void;
  onOpenTeachingCard?: () => void;
}

const DECOR_TABS: { id: DecorSubcategory; label: string; icon: typeof Sparkles }[] = [
  { id: 'todos', label: 'Todo Kalari Decor', icon: Sparkles },
  { id: 'flores-plantas', label: 'Flores y Plantas Gigantes', icon: Flower2 },
  { id: 'disfraces', label: 'Alquiler de Disfraces', icon: Shirt },
  { id: 'insumos', label: 'Insumos y Materiales', icon: Package },
];

const TONE_STYLES: Record<CatalogItem['visualTone'], string> = {
  emerald: 'from-[#1C3A2E] to-[#2F5B48]',
  terracotta: 'from-[#8E3E35] to-[#B45A4F]',
  gold: 'from-[#9A742E] to-[#C69B4B]',
  indigo: 'from-[#1E3252] to-[#325180]',
  sage: 'from-[#3E5C4B] to-[#5F826E]',
  rose: 'from-[#7E3F4E] to-[#A65C6E]',
};

export function CatalogDivisionView({
  division,
  config,
  onAddToOrder,
  onOpenTeachingCard,
}: CatalogDivisionViewProps) {
  const [decorFilter, setDecorFilter] = useState<DecorSubcategory>('todos');
  const meta = DIVISION_META[division];

  const items = CATALOG_ITEMS.filter((item) => {
    if (item.division !== division) return false;
    if (division === 'decor' && decorFilter !== 'todos') {
      return item.subcategory === decorFilter;
    }
    return true;
  });

  const handleWhatsappQuote = (item: CatalogItem) => {
    const message = `Hola ${meta.name}, me gustaría cotizar: *${item.name}* (${formatPEN(
      item.price,
    )} ${item.priceNote ?? ''}). ¿Qué disponibilidad tienen?`;
    const url = buildWhatsappUrl(config.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Cabecera de división */}
      <div
        className="relative overflow-hidden rounded-3xl p-7 text-white shadow-sm sm:p-9"
        style={{
          background: `linear-gradient(135deg, ${meta.primaryHex} 0%, #1F2421 100%)`,
        }}
      >
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3">
              <BrandMark division={division} className="h-12 w-12 ring-2 ring-white/25" />
              <div>
                <span className="text-[11px] font-semibold tracking-widest text-[#F0D4A8] uppercase">
                  División de {config.parentBrand}
                </span>
                <h1 className="font-serif-editorial text-3xl font-bold sm:text-4xl">{meta.name}</h1>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/85">{meta.description}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {division === 'aprende' && onOpenTeachingCard && (
              <button
                type="button"
                onClick={onOpenTeachingCard}
                className="inline-flex items-center gap-2 rounded-full bg-[#C69B4B] px-5 py-2.5 text-xs font-bold text-[#172235] transition-transform hover:-translate-y-0.5"
              >
                <IdCard className="h-4 w-4" />
                Ver Tarjeta Personal de Docencia
              </button>
            )}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs text-white/90">
              {division === 'elixia' && <Leaf className="h-4 w-4 text-[#F0D4A8]" />}
              {division === 'decor' && <Sparkles className="h-4 w-4 text-[#F0D4A8]" />}
              {division === 'aprende' && <GraduationCap className="h-4 w-4 text-[#F0D4A8]" />}
              <span>{items.length} opciones en catálogo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-filtros exclusivos de Kalari Decor */}
      {division === 'decor' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {DECOR_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = decorFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDecorFilter(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#8E3E35] text-white shadow-xs'
                      : 'border border-[#DDD5C7] bg-white text-[#4A4E4B] hover:border-[#8E3E35]/40 hover:text-[#8E3E35]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#6B675E]">
            Insumos, plantas gigantes y alquiler de disfraces integrados en <strong>Kalari Decor</strong>.
          </p>
        </div>
      )}

      {/* Aviso de precios editables */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E5DFD3] bg-[#F5F0E6] px-4 py-3 text-xs text-[#4C524E]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9A742E]" />
        <p>
          Los ítems marcados como <strong>referenciales</strong> son editables en{' '}
          <code className="font-mono-code rounded bg-white px-1.5 py-0.5 text-[11px]">src/data/catalog.ts</code> o
          directamente al momento de armar la <strong>Orden de Pedido PDF</strong>.
        </p>
      </div>

      {/* Grid de productos */}
      <div className="grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E5DFD3] bg-white shadow-xs transition-shadow hover:shadow-md"
          >
            <div>
              {/* Banner estilizado superior */}
              <div className={`bg-gradient-to-r ${TONE_STYLES[item.visualTone]} px-6 py-5 text-white`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {item.accentTag && (
                      <span className="inline-block rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                        {item.accentTag}
                      </span>
                    )}
                    <h2 className="font-serif-editorial mt-2 text-2xl leading-tight font-bold">
                      {item.name}
                    </h2>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      item.status === 'Disponible'
                        ? 'bg-emerald-100 text-emerald-900'
                        : item.status === 'Bajo pedido'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-white/20 text-white'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-white/85">{item.subtitle}</p>
              </div>

              {/* Cuerpo */}
              <div className="space-y-4 p-6">
                <div className="flex items-baseline justify-between border-b border-[#F0EAE0] pb-4">
                  <div>
                    <span className="font-mono-code text-2xl font-bold text-[#1F2421]">
                      {formatPEN(item.price)}
                    </span>
                    {item.priceNote && (
                      <span className="ml-2 text-xs text-[#6B675E]">{item.priceNote}</span>
                    )}
                  </div>
                  {item.isReferencePrice && (
                    <span className="rounded-md bg-[#FAF3E3] px-2 py-0.5 text-[10px] font-semibold text-[#8C6826]">
                      Ref. editable
                    </span>
                  )}
                </div>

                {/* Qué incluye */}
                <div>
                  <p className="mb-2 text-[11px] font-bold tracking-wider text-[#1C3A2E] uppercase">
                    Qué incluye exactamente
                  </p>
                  <ul className="space-y-1.5">
                    {item.includes.map((inc) => (
                      <li key={inc} className="flex items-start gap-2 text-xs text-[#343A36]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1C6B4B]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Qué NO incluye */}
                {item.excludes.length > 0 && (
                  <div className="rounded-2xl border border-[#ECD6D2] bg-[#FEF7F6] p-3.5">
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#8E3E35] uppercase">
                      <AlertCircle className="h-3.5 w-3.5" />
                      No incluye / Aclaraciones
                    </p>
                    <ul className="space-y-1">
                      {item.excludes.map((ex) => (
                        <li key={ex} className="text-[11px] leading-relaxed text-[#6E3B35]">
                          • {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Acciones */}
            <div className="flex flex-wrap gap-2.5 border-t border-[#F0EAE0] bg-[#FAF8F4] px-6 py-4">
              <button
                type="button"
                onClick={() => onAddToOrder(item)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-92"
                style={{ backgroundColor: meta.primaryHex }}
              >
                <FilePlus2 className="h-4 w-4" />
                Cargar en Orden PDF
              </button>
              <button
                type="button"
                onClick={() => handleWhatsappQuote(item)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-white px-4 py-2.5 text-xs font-semibold text-[#1F2421] transition-colors hover:border-[#1C3A2E] hover:text-[#1C3A2E]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                Cotizar
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
