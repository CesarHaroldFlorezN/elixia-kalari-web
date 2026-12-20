import type { BrandDivision, BusinessConfig, TeachingCardConfig } from '../types';

export const DEFAULT_BUSINESS_CONFIG: BusinessConfig = {
  parentBrand: 'Elixia & Kalari',
  slogan: 'Vuelve a nacer',
  address: 'Jr. Pardo 330',
  city: 'San Ramón, Chanchamayo — Junín, Perú',
  whatsappNumber: '', // Pendiente: colocar 519XXXXXXXX cuando activen el número comercial
  whatsappDisplay: 'Número comercial por activar',
  ruc: '', // Pendiente de trámite
  businessLegalName: 'Elixia & Kalari',
  instagram: '', // Por crear
  tiktok: '', // Por crear
  facebook: '', // Por crear
  websiteUrl: '', // Se actualiza al publicar en GitHub Pages / Vercel
  schedule: 'Lun a Sáb · 9:00 a. m. – 7:00 p. m.',
  ordersPin: '', // Opcional: si lo dejas vacío entra directo al módulo de preventas
};

export const DEFAULT_TEACHING_CARD: TeachingCardConfig = {
  fullName: 'César Harold Flórez Nieto',
  roleTitle: 'Docente · Clases Particulares y Asesoría Académica',
  brandTag: 'Kalari Aprende',
  credentials: 'Lic. en Administración · Esp. Finanzas y Contabilidad · Ing. de Sistemas (en curso)',
  subjects: [
    'Excel Avanzado, Power Query y Power BI',
    'Administración, Finanzas y Contabilidad',
    'Programación, SQL y Desarrollo Web',
    'Asesoría Académica, Trabajos y Proyectos',
  ],
  modalities: 'Clases presenciales (San Ramón) y virtuales en vivo',
  phoneDisplay: 'Número docente por definir',
  whatsappNumber: '',
  email: 'cesarfloreznieto@gmail.com',
  location: 'Jr. Pardo 330, San Ramón — Chanchamayo',
  schedule: 'Horarios flexibles · Previa coordinación',
  qrTargetUrl: '', // Por defecto usa la URL actual de la tarjeta digital
  theme: 'indigo-gold',
};

export const DIVISION_META: Record<
  BrandDivision,
  {
    id: BrandDivision;
    name: string;
    shortName: string;
    prefix: string;
    tagline: string;
    description: string;
    primaryHex: string;
    secondaryHex: string;
    badgeBg: string;
    badgeText: string;
    borderAccent: string;
  }
> = {
  elixia: {
    id: 'elixia',
    name: 'Elixia & Kalari',
    shortName: 'Bienestar',
    prefix: 'EK',
    tagline: 'Vuelve a nacer · Bienestar natural',
    description:
      'Zumo de noni artesanal y línea botánica de bienestar creada con enfoque natural, místico y elegante.',
    primaryHex: '#1C3A2E',
    secondaryHex: '#C69B4B',
    badgeBg: 'bg-[#1C3A2E]/10',
    badgeText: 'text-[#1C3A2E]',
    borderAccent: 'border-[#1C3A2E]/25',
  },
  decor: {
    id: 'decor',
    name: 'Kalari Decor',
    shortName: 'Decoración',
    prefix: 'KD',
    tagline: 'Flores y plantas gigantes · Insumos · Disfraces',
    description:
      'Decoración artesanal de gran formato con flores y plantas gigantes, venta de insumos para manualidades y alquiler de disfraces.',
    primaryHex: '#8E3E35',
    secondaryHex: '#C69B4B',
    badgeBg: 'bg-[#8E3E35]/10',
    badgeText: 'text-[#8E3E35]',
    borderAccent: 'border-[#8E3E35]/25',
  },
  aprende: {
    id: 'aprende',
    name: 'Kalari Aprende',
    shortName: 'Aprende',
    prefix: 'KA',
    tagline: 'Clases particulares · Asesorías · Talleres',
    description:
      'Formación práctica en análisis de datos, finanzas, sistemas y talleres creativos presenciales o virtuales.',
    primaryHex: '#23395B',
    secondaryHex: '#C69B4B',
    badgeBg: 'bg-[#23395B]/10',
    badgeText: 'text-[#23395B]',
    borderAccent: 'border-[#23395B]/25',
  },
};

export const STORAGE_KEYS = {
  businessConfig: 'elixia_kalari_business_config_v1',
  orders: 'elixia_kalari_orders_v1',
  teachingCard: 'elixia_kalari_teaching_card_v1',
} as const;
