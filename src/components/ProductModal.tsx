import { useEffect, useRef, useState } from 'react';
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
  initialPhotoIndex?: number;
  config: PublicSiteConfig;
  onClose: () => void;
}

export function ProductModal({
  item,
  initialPhotoIndex = 0,
  config,
  onClose,
}: ProductModalProps) {
  const [activePhoto, setActivePhoto] = useState(initialPhotoIndex);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ down: false, startX: 0, startScroll: 0 });

  const totalPhotos = item?.images.length ?? 0;
  const hasMultiplePhotos = totalPhotos > 1;

  const scrollToPhoto = (idx: number, smooth = true) => {
    if (!item || totalPhotos === 0) return;
    const clamped = ((idx % totalPhotos) + totalPhotos) % totalPhotos;
    setActivePhoto(clamped);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    }
  };

  useEffect(() => {
    if (!item) return;
    const safeStart = Math.max(0, Math.min(item.images.length - 1, initialPhotoIndex));
    setActivePhoto(safeStart);
    requestAnimationFrame(() => {
      const el = trackRef.current;
      if (el) {
        el.scrollTo({ left: safeStart * el.clientWidth, behavior: 'auto' });
      }
    });
  }, [item?.id, initialPhotoIndex]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (hasMultiplePhotos && e.key === 'ArrowRight') {
        scrollToPhoto(activePhoto + 1);
      }
      if (hasMultiplePhotos && e.key === 'ArrowLeft') {
        scrollToPhoto(activePhoto - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose, hasMultiplePhotos, activePhoto]);

  if (!item) return null;

  const divStyle = DIVISION_STYLES[item.division];

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activePhoto && idx >= 0 && idx < totalPhotos) {
      setActivePhoto(idx);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasMultiplePhotos || e.button !== 0 || !trackRef.current) return;
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
    };
    trackRef.current.classList.add('is-dragging');
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!dragRef.current.down || !el) return;
    el.scrollLeft = dragRef.current.startScroll - (e.clientX - dragRef.current.startX);
  };

  const finishMouseDrag = () => {
    const el = trackRef.current;
    if (!dragRef.current.down || !el) return;
    dragRef.current.down = false;
    el.classList.remove('is-dragging');
    const nearest = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    scrollToPhoto(nearest, true);
  };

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
      className="modal-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div
        className="modal-card-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-[32px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] shadow-sm transition-transform duration-200 hover:scale-105 hover:bg-[#E8E8ED]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-12">
          {/* Galería multi-ángulo deslizable (swipe táctil + arrastre mouse + teclado) */}
          <div className="bg-[#F5F5F7] p-6 md:col-span-6 md:flex md:flex-col md:justify-between">
            <div className="relative overflow-hidden rounded-2xl bg-[#ECECEF]">
              {totalPhotos > 0 ? (
                <div
                  ref={trackRef}
                  onScroll={handleScroll}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={finishMouseDrag}
                  onMouseLeave={finishMouseDrag}
                  className={`gallery-snap aspect-[4/3] w-full ${
                    hasMultiplePhotos ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                >
                  {item.images.map((src, idx) => (
                    <div key={`${src}-${idx}`} className="gallery-slide">
                      <img
                        src={src}
                        alt={`${item.name} — ángulo ${idx + 1} de ${totalPhotos}`}
                        draggable={false}
                        loading={idx === activePhoto ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-full w-full select-none object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <ProductVisual
                  item={item}
                  imageIndex={0}
                  className="aspect-[4/3] w-full"
                  showPhotoCountBadge={false}
                />
              )}

              {hasMultiplePhotos && (
                <>
                  <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {activePhoto + 1} / {totalPhotos}
                  </span>

                  <button
                    type="button"
                    onClick={() => scrollToPhoto(activePhoto - 1)}
                    className="absolute top-1/2 left-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#1D1D1F] shadow-md transition-transform hover:scale-105 hover:bg-white"
                    aria-label="Ángulo anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToPhoto(activePhoto + 1)}
                    className="absolute top-1/2 right-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#1D1D1F] shadow-md transition-transform hover:scale-105 hover:bg-white"
                    aria-label="Ángulo siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  {/* Puntos indicadores */}
                  <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
                    <div className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1">
                      {item.images.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Ir al ángulo ${idx + 1}`}
                          onClick={() => scrollToPhoto(idx)}
                          className={`h-1.5 rounded-full transition-all duration-200 ${
                            activePhoto === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {hasMultiplePhotos && (
              <div className="mt-4 space-y-2">
                <p className="text-center text-[11px] font-medium text-[#6E6E73]">
                  Desliza la foto o toca una miniatura para ver cada ángulo
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {item.images.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => scrollToPhoto(idx)}
                      className={`h-14 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-transform duration-200 ${
                        activePhoto === idx
                          ? 'scale-105 border-[#1D1D1F]'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${item.name} miniatura ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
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
