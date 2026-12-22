import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  X,
} from 'lucide-react';
import type { PublicCatalogItem, PublicSiteConfig } from '../types';
import { DIVISION_STYLES } from '../config/siteConfig';
import { buildWhatsappUrl, formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  item: PublicCatalogItem | null;
  config: PublicSiteConfig;
  onClose: () => void;
}

export function ProductModal({ item, config, onClose }: ProductModalProps) {
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    setActivePhoto(0);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const divStyle = DIVISION_STYLES[item.division];
  const hasMultiplePhotos = item.images.length > 1;

  const handleConsult = () => {
    const isClassOrService = item.division === 'aprende' || item.stockAvailable === null;
    const msg = isClassOrService
      ? `Hola ${divStyle.name}, quisiera consultar horarios y disponibilidad para *${item.name}* (${formatPEN(item.price)}${
          item.priceNote ? ` ${item.priceNote}` : ''
        }).`
      : `Hola ${divStyle.name}, me interesa *${item.name}* (${formatPEN(item.price)}${
          item.priceNote ? ` ${item.priceNote}` : ''
        }). ¿Podrían brindarme más detalles y disponibilidad?`;
    window.open(buildWhatsappUrl(config.whatsappNumber, msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="modal-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div
        className="modal-card-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[32px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7]/90 text-[#1D1D1F] backdrop-blur-md transition-transform duration-200 hover:scale-105 hover:bg-[#E8E8ED]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-12">
          {/* Galería izquierda con cross-fade suave entre fotos */}
          <div className="bg-[#F5F5F7] p-6 md:col-span-6 md:flex md:flex-col md:justify-between">
            <div className="relative overflow-hidden rounded-2xl">
              <div key={activePhoto} className="photo-fade-in">
                <ProductVisual
                  item={item}
                  imageIndex={activePhoto}
                  className="aspect-[4/3] w-full"
                  showPhotoCountBadge={false}
                />
              </div>

              {hasMultiplePhotos && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhoto((prev) => (prev - 1 + item.images.length) % item.images.length)
                    }
                    className="absolute top-1/2 left-3 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1D1D1F] shadow-sm backdrop-blur-md transition-transform hover:scale-105 hover:bg-white"
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhoto((prev) => (prev + 1) % item.images.length)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1D1D1F] shadow-sm backdrop-blur-md transition-transform hover:scale-105 hover:bg-white"
                    aria-label="Foto siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {hasMultiplePhotos && (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {item.images.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`h-14 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                      activePhoto === idx
                        ? 'scale-105 border-[#1D1D1F]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt={`${item.name} ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Detalles derecha */}
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
            <div className="space-y-5">
              <div>
                <p
                  className="text-xs font-semibold tracking-wide uppercase"
                  style={{ color: divStyle.accentHex }}
                >
                  {divStyle.name}
                  {item.accentTag ? ` · ${item.accentTag}` : ''}
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
                  {item.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">{item.subtitle}</p>
              </div>

              {/* Precio + Stock */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-y border-black/8 py-4">
                <div>
                  <span className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
                    {formatPEN(item.price)}
                  </span>
                  {item.priceNote && (
                    <span className="ml-2 text-xs text-[#6E6E73]">{item.priceNote}</span>
                  )}
                </div>

                <div className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F]">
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
                </div>
              </div>

              {/* Qué incluye */}
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#1D1D1F] uppercase">
                  Qué incluye
                </p>
                <ul className="mt-2.5 space-y-2">
                  {item.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#424245]">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* No incluye */}
              {item.excludes.length > 0 && (
                <div className="rounded-2xl bg-[#F5F5F7] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                    <AlertCircle className="h-3.5 w-3.5" />
                    No incluye
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-[#6E6E73]">
                    {item.excludes.map((ex) => (
                      <li key={ex}>• {ex}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 pt-2">
              <button
                type="button"
                onClick={handleConsult}
                className="cta-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-3.5 text-sm font-medium text-white transition-transform duration-300 hover:scale-[1.01] hover:bg-black"
              >
                <MessageCircle className="h-4 w-4 text-[#4ADE80]" />
                {item.division === 'aprende'
                  ? 'Consultar horarios y clases por WhatsApp'
                  : 'Consultar o reservar por WhatsApp'}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-[#86868B]">
                Atención presencial en {config.address}, San Ramón
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
