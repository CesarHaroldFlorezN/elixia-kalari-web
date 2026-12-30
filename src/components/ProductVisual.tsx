import { useEffect, useRef, useState } from 'react';
import {
  Armchair,
  Camera,
  ChevronLeft,
  ChevronRight,
  Flower2,
  GraduationCap,
  Leaf,
  Lightbulb,
  Package,
  Shirt,
} from 'lucide-react';
import type { PublicCatalogItem } from '../types';

interface ProductVisualProps {
  item: PublicCatalogItem;
  imageIndex?: number;
  className?: string;
  showPhotoCountBadge?: boolean;
  interactiveGallery?: boolean;
  priority?: boolean;
  onActiveIndexChange?: (idx: number) => void;
}

function OptimizedImage({
  src,
  alt,
  priority,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F4F3EF] p-2.5 sm:p-3">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#F6F5F2] via-[#ECEAE4] to-[#F6F5F2]"
        />
      )}
      <img
        src={src}
        alt={alt}
        draggable={false}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`h-full w-full select-none rounded-xl object-contain transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className ?? ''}`}
      />
    </div>
  );
}

export function ProductVisual({
  item,
  imageIndex = 0,
  className = 'aspect-[4/5] w-full',
  showPhotoCountBadge = true,
  interactiveGallery = false,
  priority = false,
  onActiveIndexChange,
}: ProductVisualProps) {
  const [activeIdx, setActiveIdx] = useState(imageIndex);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({ down: false, startX: 0, startScroll: 0, moved: false });
  const suppressClickRef = useRef(false);

  useEffect(() => {
    setActiveIdx(imageIndex);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: imageIndex * trackRef.current.clientWidth, behavior: 'auto' });
    }
  }, [item.id, imageIndex]);

  const totalPhotos = item.images.length;
  const canSwipeInCard = interactiveGallery && totalPhotos > 1;

  const goToSlide = (targetIdx: number, instant = false) => {
    const clamped = Math.max(0, Math.min(totalPhotos - 1, targetIdx));
    const useSmooth = !instant && Math.abs(clamped - activeIdx) === 1;
    setActiveIdx(clamped);
    onActiveIndexChange?.(clamped);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: useSmooth ? 'smooth' : 'instant',
      });
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== activeIdx && nextIdx >= 0 && nextIdx < totalPhotos) {
      setActiveIdx(nextIdx);
      onActiveIndexChange?.(nextIdx);
    }
  };

  // Soporte de arrastre horizontal con mouse en PC además del swipe táctil nativo
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !trackRef.current) return;
    dragStateRef.current = {
      down: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
      moved: false,
    };
    trackRef.current.classList.add('is-dragging');
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const el = trackRef.current;
    if (!state.down || !el) return;
    const delta = e.clientX - state.startX;
    if (Math.abs(delta) > 8) {
      state.moved = true;
    }
    el.scrollLeft = state.startScroll - delta;
  };

  const finishMouseDrag = () => {
    const state = dragStateRef.current;
    const el = trackRef.current;
    if (!state.down || !el) return;
    state.down = false;
    el.classList.remove('is-dragging');
    if (state.moved) {
      suppressClickRef.current = true;
      const target = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      goToSlide(target);
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);
    }
  };

  // Caso 1: Galería multi-ángulo deslizable directa en tarjeta
  if (canSwipeInCard) {
    return (
      <div
        className={`group/gallery relative overflow-hidden bg-[#F4F3EF] ${className}`}
        onClickCapture={(e) => {
          if (suppressClickRef.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={finishMouseDrag}
          onMouseLeave={finishMouseDrag}
          className="gallery-snap h-full w-full cursor-grab active:cursor-grabbing"
          aria-label={`Galería deslizable de ${item.name}`}
        >
          {item.images.map((src, idx) => (
            <div key={`${src}-${idx}`} className="gallery-slide">
              <OptimizedImage
                src={src}
                alt={`${item.name} — vista ${idx + 1} de ${totalPhotos}`}
                priority={priority && idx === 0}
              />
            </div>
          ))}
        </div>

        {/* Flechas discretas para cambiar ángulo sin abrir el modal */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToSlide(activeIdx === 0 ? totalPhotos - 1 : activeIdx - 1);
          }}
          aria-label="Ángulo anterior"
          className="absolute top-1/2 left-2.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D1D1F] opacity-90 shadow-sm transition-opacity duration-200 hover:bg-white sm:opacity-0 sm:group-hover/gallery:opacity-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToSlide(activeIdx === totalPhotos - 1 ? 0 : activeIdx + 1);
          }}
          aria-label="Ángulo siguiente"
          className="absolute top-1/2 right-2.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D1D1F] opacity-90 shadow-sm transition-opacity duration-200 hover:bg-white sm:opacity-0 sm:group-hover/gallery:opacity-100"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Contador de ángulos arriba a la derecha */}
        {showPhotoCountBadge && (
          <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-white">
            <Camera className="h-3 w-3" />
            {activeIdx + 1} / {totalPhotos}
          </span>
        )}

        {/* Puntos indicadores estilo Apple abajo al centro */}
        <div
          className="absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-1.5 rounded-full bg-black/38 px-2.5 py-1">
            {item.images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Ver ángulo ${idx + 1}`}
                onClick={() => goToSlide(idx, true)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === activeIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Caso 2: Una sola foto real (o vista estática controlada)
  const activeSrc = item.images[imageIndex];
  if (activeSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#F4F3EF] ${className}`}>
        <OptimizedImage
          src={activeSrc}
          alt={item.name}
          priority={priority}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.025]"
        />
        {showPhotoCountBadge && totalPhotos > 1 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white">
            <Camera className="h-3 w-3" />
            {totalPhotos} fotos
          </span>
        )}
      </div>
    );
  }

  // Caso 3: Estudio minimalista ligero cuando aún no hay fotos cargadas
  const studioStyles = (() => {
    if (item.division === 'elixia') {
      return {
        bg: 'from-[#EFF4F0] via-[#E5EDE7] to-[#D9E5DD]',
        ring: 'border-[#1C3A2E]/15',
        iconColor: 'text-[#1C3A2E]',
        label: 'Elixia & Kalari',
        Icon: Leaf,
      };
    }
    if (item.division === 'aprende') {
      return {
        bg: 'from-[#EEF2F7] via-[#E4EBF4] to-[#D8E2F0]',
        ring: 'border-[#1D3557]/15',
        iconColor: 'text-[#1D3557]',
        label: 'Kalari Aprende',
        Icon: GraduationCap,
      };
    }
    if (item.subcategory === 'madera') {
      return {
        bg: 'from-[#F6F1EA] via-[#EDE3D5] to-[#E3D3BE]',
        ring: 'border-[#7C4D2B]/20',
        iconColor: 'text-[#7C4D2B]',
        label: 'Artículos de Madera',
        Icon: Armchair,
      };
    }
    if (item.subcategory === 'iluminacion') {
      return {
        bg: 'from-[#1D1E26] via-[#252734] to-[#1A1C24]',
        ring: 'border-[#F3DDA8]/30',
        iconColor: 'text-[#F3DDA8]',
        label: 'Decoración con Electricidad',
        Icon: Lightbulb,
        dark: true,
      };
    }
    if (item.subcategory === 'disfraces') {
      return {
        bg: 'from-[#F7F1F3] via-[#EFE5E8] to-[#E8D8DD]',
        ring: 'border-[#8E3E35]/15',
        iconColor: 'text-[#8E3E35]',
        label: 'Alquiler de Disfraces',
        Icon: Shirt,
      };
    }
    if (item.subcategory === 'insumos') {
      return {
        bg: 'from-[#F5F3EE] via-[#ECE8DF] to-[#E2DDD0]',
        ring: 'border-[#6D5D42]/15',
        iconColor: 'text-[#6D5D42]',
        label: 'Insumos Kalari Decor',
        Icon: Package,
      };
    }
    return {
      bg: 'from-[#FAF1EE] via-[#F4E4DF] to-[#ECD6CE]',
      ring: 'border-[#8E3E35]/15',
      iconColor: 'text-[#8E3E35]',
      label: 'Flores & Plantas Gigantes',
      Icon: Flower2,
    };
  })();

  const Icon = studioStyles.Icon;
  const isDark = Boolean('dark' in studioStyles && studioStyles.dark);

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${studioStyles.bg} ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 42%, rgba(243, 221, 168, 0.22), transparent 58%)'
            : 'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.72), transparent 60%)',
        }}
      />

      <div
        className={`relative flex h-20 w-20 items-center justify-center rounded-[24px] border shadow-xs transition-transform duration-300 ease-out group-hover:scale-105 ${
          isDark ? 'bg-white/10' : 'bg-white/90'
        } ${studioStyles.ring}`}
      >
        <Icon className={`h-9 w-9 stroke-[1.5] ${studioStyles.iconColor}`} />
      </div>

      <span
        className={`relative mt-4 text-[11px] font-medium tracking-widest uppercase ${
          isDark ? 'text-[#F3DDA8]' : 'text-[#6E6E73]'
        }`}
      >
        {studioStyles.label}
      </span>
      <span
        className={`relative mt-1 rounded-full px-3 py-0.5 text-[10px] font-medium ${
          isDark ? 'bg-white/10 text-white/75' : 'bg-white/80 text-[#86868B]'
        }`}
      >
        Galería lista para fotos reales
      </span>
    </div>
  );
}
