import type { BrandDivision, PublicCatalogItem } from '../types';
import { PUBLIC_CATALOG } from '../data/catalog';

/**
 * Capa de lectura pública del catálogo.
 *
 * FASE 1 (actual): Lee el catálogo estático público (src/data/catalog.ts),
 *                  cero exposición de datos privados.
 * FASE 3 (próxima): Conectar aquí `supabase.from('public_catalog_view').select('*')`
 *                   protegido con Row Level Security (SOLO LECTURA sobre ítems publicados).
 */
export function getPublicCatalog(division?: BrandDivision): PublicCatalogItem[] {
  if (!division) return PUBLIC_CATALOG;
  return PUBLIC_CATALOG.filter((item) => item.division === division);
}
