import {
  Armchair,
  Camera,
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
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {showPhotoCountBadge && item.images.length > 1 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white">
            <Camera className="h-3 w-3" />
            {item.images.length} fotos
          </span>
        )}
      </div>
    );
  }

  // Estudio minimalista ligero (cero blur-3xl ni backdrop-blur pesados para fluidez 120Hz)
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
      {/* Halo ligero sin Gaussian blur */}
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
        className={`relative flex h-20 w-20 items-center justify-center rounded-[24px] border shadow-xs transition-transform duration-500 ease-out group-hover:scale-105 ${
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
