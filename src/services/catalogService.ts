import type {
  BrandDivision,
  PublicCatalogItem,
  PublicSiteConfig,
  PublicTeachingCard,
} from '../types';
import { PUBLIC_CATALOG } from '../data/catalog';
import { PUBLIC_SITE_CONFIG, PUBLIC_TEACHING_CARD } from '../config/siteConfig';
import { supabase } from '../lib/supabase';

interface RpcCatalogRow {
  id: string;
  division: BrandDivision;
  subcategory: PublicCatalogItem['subcategory'] | null;
  name: string;
  subtitle: string;
  price: number | string;
  price_note: string | null;
  status: PublicCatalogItem['status'];
  stock_available: number | null;
  stock_label: string;
  accent_tag: string | null;
  includes: string[] | null;
  excludes: string[] | null;
  images: string[] | null;
}

export function getFallbackCatalog(division?: BrandDivision): PublicCatalogItem[] {
  if (!division) return PUBLIC_CATALOG;
  return PUBLIC_CATALOG.filter((item) => item.division === division);
}

/**
 * Lee el catálogo público en tiempo real desde Supabase mediante RPC segura (SOLO LECTURA).
 * Jamás accede a costos, recetas ni productos ocultos.
 * Si no hay conexión, cae limpiamente al catálogo estático local para nunca mostrar pantalla vacía.
 */
export async function fetchLivePublicCatalog(): Promise<{
  items: PublicCatalogItem[];
  source: 'supabase' | 'fallback';
}> {
  try {
    const { data, error } = await supabase.rpc('get_public_catalog');
    if (error || !Array.isArray(data) || data.length === 0) {
      return { items: PUBLIC_CATALOG, source: 'fallback' };
    }

    const mapped: PublicCatalogItem[] = (data as RpcCatalogRow[]).map((row) => ({
      id: row.id,
      division: row.division,
      ...(row.subcategory ? { subcategory: row.subcategory } : {}),
      name: row.name,
      subtitle: row.subtitle || '',
      price: Number(row.price) || 0,
      ...(row.price_note ? { priceNote: row.price_note } : {}),
      status: row.status,
      stockAvailable: row.stock_available,
      stockLabel: row.stock_label || row.status,
      ...(row.accent_tag ? { accentTag: row.accent_tag } : {}),
      includes: Array.isArray(row.includes) ? row.includes : [],
      excludes: Array.isArray(row.excludes) ? row.excludes : [],
      images: Array.isArray(row.images) ? row.images : [],
    }));

    return { items: mapped, source: 'supabase' };
  } catch {
    return { items: PUBLIC_CATALOG, source: 'fallback' };
  }
}

/**
 * Lee datos públicos de contacto, redes y tarjeta de docencia desde Supabase (sin PIN ni datos internos).
 */
export async function fetchLivePublicSiteInfo(): Promise<{
  siteConfig: PublicSiteConfig;
  teachingCard: PublicTeachingCard;
}> {
  try {
    const { data, error } = await supabase.rpc('get_public_site_info');
    if (error || !data || typeof data !== 'object') {
      return { siteConfig: PUBLIC_SITE_CONFIG, teachingCard: PUBLIC_TEACHING_CARD };
    }
    const payload = data as {
      business?: Partial<PublicSiteConfig>;
      teaching_card?: Partial<PublicTeachingCard>;
    };
    return {
      siteConfig: { ...PUBLIC_SITE_CONFIG, ...(payload.business || {}) },
      teachingCard: { ...PUBLIC_TEACHING_CARD, ...(payload.teaching_card || {}) },
    };
  } catch {
    return { siteConfig: PUBLIC_SITE_CONFIG, teachingCard: PUBLIC_TEACHING_CARD };
  }
}
