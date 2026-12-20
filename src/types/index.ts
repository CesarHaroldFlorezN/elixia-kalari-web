export type BrandDivision = 'elixia' | 'decor' | 'aprende';

export type DecorSubcategory = 'todos' | 'flores-plantas' | 'disfraces' | 'insumos';

export type PublicTab = 'inicio' | 'elixia' | 'decor' | 'aprende' | 'docencia';

export interface PublicSiteConfig {
  parentBrand: string;
  slogan: string;
  address: string;
  city: string;
  schedule: string;
  whatsappNumber: string; // formato 519XXXXXXXX (vacío mientras se activa el número comercial)
  whatsappDisplay: string;
  instagram: string;
  tiktok: string;
  facebook: string;
}

export interface PublicCatalogItem {
  id: string;
  division: BrandDivision;
  subcategory?: Exclude<DecorSubcategory, 'todos'>;
  name: string;
  subtitle: string;
  price: number;
  priceNote?: string;
  status: 'Disponible' | 'Bajo pedido' | 'Próximamente';
  /** Cantidad de stock visible al cliente (null si prefieres no mostrar número exacto) */
  stockAvailable: number | null;
  stockLabel: string;
  includes: string[];
  excludes: string[];
  accentTag?: string;
  /** Rutas dentro de public/fotos/... — soporta múltiples fotos por producto */
  images: string[];
}

export interface PublicTeachingCard {
  fullName: string;
  roleTitle: string;
  brandTag: string;
  credentials: string;
  subjects: string[];
  modalities: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  location: string;
  schedule: string;
}
