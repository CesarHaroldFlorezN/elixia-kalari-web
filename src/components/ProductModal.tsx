import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  X,
  ZoomIn,
  ZoomOut,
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
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ down: false, startX: 0, startScroll: 0, moved: false });

  const totalPhotos = item?.images.length ?? 0;
  const hasMultiplePhotos = totalPhotos > 1;

  const scrollToPhoto = (idx: number, smooth?: boolean) => {
    if (!item || totalPhotos === 0) return;
    const clamped = ((idx % totalPhotos) + totalPhotos) % totalPhotos;
    // Solo animar deslizamiento si es 1 paso adyacente y NO estamos en Lightbox; saltos a miniaturas o vuelta 6->1 son inmediatos
    const isAdjacentStep = Math.abs(clamped - activePhoto) === 1;
    const useSmooth = smooth ?? (isAdjacentStep && !lightboxOpen);
    setActivePhoto(clamped);
    setZoomed(false);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: useSmooth ? 'smooth' : 'auto' });
    }
  };

  useEffect(() => {
    if (!item) return;
    const safeStart = Math.max(0, Math.min(item.images.length - 1, initialPhotoIndex));
    setActivePhoto(safeStart);
    setLightboxOpen(false);
    setZoomed(false);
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
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
          setZoomed(false);
        } else {
          onClose();
        }
        return;
      }
      if (hasMultiplePhotos && e.key === 'ArrowRight') {
        scrollToPhoto(activePhoto + 1);
      }
      if (hasMultiplePhotos && e.key === 'ArrowLeft') {
        scrollToPhoto(activePhoto - 1);
      }
      if (lightboxOpen && (e.key === '+' || e.key === '=')) {
        setZoomed(true);
      }
      if (lightboxOpen && e.key === '-') {
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose, hasMultiplePhotos, activePhoto, lightboxOpen]);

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
    if (e.button !== 0 || !trackRef.current) return;
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
      moved: false,
    };
    if (hasMultiplePhotos) {
      trackRef.current.classList.add('is-dragging');
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!dragRef.current.down || !el || !hasMultiplePhotos) return;
    const delta = e.clientX - dragRef.current.startX;
    if (Math.abs(delta) > 8) {
      dragRef.current.moved = true;
    }
    el.scrollLeft = dragRef.current.startScroll - delta;
  };

  const finishMouseDrag = () => {
    const el = trackRef.current;
    if (!dragRef.current.down || !el) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.down = false;
    el.classList.remove('is-dragging');
    if (wasMoved && hasMultiplePhotos) {
      const nearest = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      scrollToPhoto(nearest, true);
    }
  };

  const handleOpenLightbox = () => {
    if (totalPhotos === 0 || dragRef.current.moved) return;
    setZoomed(false);
    setZoomOrigin({ x: 50, y: 50 });
    setLightboxOpen(true);
  };

  const handleLightboxPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleToggleZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    setZoomed((z) => !z);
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
    <>
      <div
        className="modal-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-3 sm:p-5"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
      >
        <div
          className="modal-card-in relative max-h-[94vh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-[32px] bg-white shadow-2xl"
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
            {/* ==================== GALERÍA EDITORIAL COMPLETA (SIN RECORTAR + CLICK PARA AMPLIAR) ==================== */}
            <div className="bg-[#F6F5F2] p-5 sm:p-6 md:col-span-7 md:flex md:flex-col md:justify-between">
              <div className="group/stage relative overflow-hidden rounded-2xl bg-[#EFECE6]">
                {totalPhotos > 0 ? (
                  <div
                    ref={trackRef}
                    onScroll={handleScroll}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={finishMouseDrag}
                    onMouseLeave={finishMouseDrag}
                    className="gallery-snap h-[370px] w-full sm:h-[460px] md:h-[510px]"
                  >
                    {item.images.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        onClick={handleOpenLightbox}
                        title="Haz clic para ampliar a pantalla completa y hacer zoom"
                        className="gallery-slide flex h-full w-full cursor-zoom-in items-center justify-center p-3 sm:p-4"
                      >
                        <img
                          src={src}
                          alt={`${item.name} — ángulo ${idx + 1} de ${totalPhotos}`}
                          draggable={false}
                          loading={idx === activePhoto ? 'eager' : 'lazy'}
                          decoding="async"
                          className="max-h-full max-w-full select-none rounded-xl object-contain shadow-xs transition-transform duration-300 group-hover/stage:scale-[1.015]"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <ProductVisual
                    item={item}
                    imageIndex={0}
                    className="h-[370px] w-full sm:h-[460px]"
                    showPhotoCountBadge={false}
                  />
                )}

                {/* Contador + Botón explícito Ampliar / Zoom */}
                {totalPhotos > 0 && (
                  <>
                    <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-black/68 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {activePhoto + 1} / {totalPhotos}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomed(false);
                        setLightboxOpen(true);
                      }}
                      className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/94 px-3 py-1.5 text-[11px] font-semibold text-[#1D1D1F] shadow-sm ring-1 ring-black/10 transition-transform hover:scale-105 hover:bg-white"
                      aria-label="Ampliar foto a pantalla completa"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      Ampliar
                    </button>
                  </>
                )}

                {hasMultiplePhotos && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToPhoto(activePhoto - 1);
                      }}
                      className="absolute top-1/2 left-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/94 text-[#1D1D1F] shadow-md transition-transform hover:scale-105 hover:bg-white"
                      aria-label="Ángulo anterior"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToPhoto(activePhoto + 1);
                      }}
                      className="absolute top-1/2 right-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/94 text-[#1D1D1F] shadow-md transition-transform hover:scale-105 hover:bg-white"
                      aria-label="Ángulo siguiente"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>

                    {/* Puntos indicadores */}
                    <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
                      <div className="flex items-center gap-1.5 rounded-full bg-black/42 px-2.5 py-1">
                        {item.images.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            aria-label={`Ir al ángulo ${idx + 1}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              scrollToPhoto(idx, false);
                            }}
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

              {/* Tira de miniaturas completas (estilo Apple Store / West Elm) */}
              {totalPhotos > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-[#6E6E73]">
                    <ZoomIn className="h-3.5 w-3.5" />
                    Toca la foto para verla en pantalla completa y hacer zoom
                  </p>
                  {hasMultiplePhotos && (
                    <div className="flex justify-center gap-2 overflow-x-auto pb-1">
                      {item.images.map((src, idx) => (
                        <button
                          key={`${src}-${idx}`}
                          type="button"
                          onClick={() => scrollToPhoto(idx, false)}
                          className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-1 transition-transform duration-200 ${
                            activePhoto === idx
                              ? 'scale-105 border-[#1D1D1F] shadow-xs'
                              : 'border-transparent opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={src}
                            alt={`${item.name} miniatura ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-full object-contain"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ==================== DETALLES DERECHA ==================== */}
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-5">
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
                  {item.subtitle && (
                    <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">{item.subtitle}</p>
                  )}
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

                {/* Qué incluye (solo si tiene ítems) */}
                {item.includes.length > 0 && (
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
                )}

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

      {/* ==================== LIGHTBOX PANTALLA COMPLETA CON ZOOM INTERACTIVO (2.2×) ==================== */}
      {lightboxOpen && totalPhotos > 0 && (
        <div
          className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-[#0B0C0E]/96 p-4 text-white"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada de ${item.name}`}
        >
          {/* Barra superior del Lightbox */}
          <div
            className="flex w-full max-w-6xl items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{item.name}</p>
              <p className="text-[11px] text-white/65">
                Foto {activePhoto + 1} de {totalPhotos} ·{' '}
                {zoomed ? 'Mueve el cursor para explorar detalles · Clic para alejar' : 'Haz clic en la foto para acercar (2.2×)'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/24"
              >
                {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                {zoomed ? 'Alejar (1×)' : 'Acercar (2.2×)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                aria-label="Cerrar vista ampliada"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/14 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Escenario central con zoom GPU suave */}
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center py-4">
            {hasMultiplePhotos && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToPhoto(activePhoto - 1);
                }}
                aria-label="Foto anterior"
                className="absolute left-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/14 text-white backdrop-blur-xs transition-colors hover:bg-white/28 sm:left-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              onClick={handleToggleZoom}
              onMouseMove={handleLightboxPointerMove}
              className={`relative flex max-h-[78vh] max-w-[90vw] items-center justify-center overflow-hidden rounded-2xl ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={item.images[activePhoto]}
                alt={`${item.name} — vista completa ${activePhoto + 1}`}
                draggable={false}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: zoomed ? 'scale(2.2)' : 'scale(1)',
                }}
                className="max-h-[78vh] max-w-[90vw] select-none object-contain transition-transform duration-300 ease-out"
              />
            </div>

            {hasMultiplePhotos && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToPhoto(activePhoto + 1);
                }}
                aria-label="Foto siguiente"
                className="absolute right-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/14 text-white backdrop-blur-xs transition-colors hover:bg-white/28 sm:right-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Miniaturas inferiores en pantalla completa */}
          {hasMultiplePhotos ? (
            <div
              className="flex max-w-full gap-2 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {item.images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => scrollToPhoto(idx, false)}
                  className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-white/10 p-0.5 transition-all ${
                    activePhoto === idx
                      ? 'scale-105 border-white opacity-100'
                      : 'border-transparent opacity-55 hover:opacity-90'
                  }`}
                >
                  <img
                    src={src}
                    alt={`Ángulo ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="h-2" />
          )}
        </div>
      )}
    </>
  );
}
