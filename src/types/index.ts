export type BrandDivision = 'elixia' | 'decor' | 'aprende';

export type DecorSubcategory =
  | 'todos'
  | 'flores-plantas'
  | 'paquetes-eventos'
  | 'madera'
  | 'iluminacion'
  | 'disfraces'
  | 'insumos';

export type PublicTab = 'inicio' | 'elixia' | 'decor' | 'aprende' | 'docencia';

export interface PublicSiteConfig {
  parentBrand: string;
  slogan: string;
  address: string;
  city: string;
  schedule: string;
  whatsappNumber: string;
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
  stockAvailable: number | null;
  stockLabel: string;
  includes: string[];
  excludes: string[];
  accentTag?: string;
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
