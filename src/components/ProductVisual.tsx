import { Camera, Flower2, GraduationCap, Leaf, Package, Shirt } from 'lucide-react';
import type { PublicCatalogItem } from '../types';

interface ProductVisualProps {
  item: PublicCatalogItem;
  imageIndex?: number;
  className?: string;
  showPhotoCountBadge?: boolean;
}

export function ProductVisual({
  item,
  imageIndex = 0,
  className = 'aspect-[4/3] w-full',
  showPhotoCountBadge = true,
}: ProductVisualProps) {
  const activeSrc = item.images[imageIndex];

  if (activeSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#F5F5F7] ${className}`}>
        <img
          src={activeSrc}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {showPhotoCountBadge && item.images.length > 1 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            <Camera className="h-3 w-3" />
            {item.images.length} fotos
          </span>
        )}
      </div>
    );
  }

  // Estudio visual minimalista estilo Apple mientras se cargan fotos reales
  const studioStyles = (() => {
    if (item.division === 'elixia') {
      return {
        bg: 'from-[#EFF4F0] via-[#E4ECE6] to-[#D7E4DB]',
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

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${studioStyles.bg} ${className}`}
    >
      {/* Halo sutil de estudio */}
      <div className="pointer-events-none absolute h-52 w-52 rounded-full bg-white/55 blur-3xl transition-transform duration-700 group-hover:scale-125" />

      <div
        className={`relative flex h-20 w-20 items-center justify-center rounded-[24px] border bg-white/80 shadow-xs backdrop-blur-md transition-transform duration-700 ease-out group-hover:scale-105 ${studioStyles.ring}`}
      >
        <Icon className={`h-9 w-9 stroke-[1.5] ${studioStyles.iconColor}`} />
      </div>

      <span className="relative mt-4 text-[11px] font-medium tracking-widest text-[#6E6E73] uppercase">
        {studioStyles.label}
      </span>
      <span className="relative mt-1 rounded-full bg-white/75 px-3 py-0.5 text-[10px] font-medium text-[#86868B] backdrop-blur-xs">
        Galería lista para fotos reales
      </span>
    </div>
  );
}
