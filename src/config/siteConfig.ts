import type { BrandDivision, PublicSiteConfig, PublicTeachingCard } from '../types';

/**
 * ÚNICO archivo de datos públicos de contacto.
 * REGLA DE SEGURIDAD: No colocar nunca contraseñas, claves API, costos ni datos de clientes aquí.
 */
export const PUBLIC_SITE_CONFIG: PublicSiteConfig = {
  parentBrand: 'Elixia & Kalari',
  slogan: 'Vuelve a nacer',
  address: 'Jr. Pardo 330',
  city: 'San Ramón, Chanchamayo — Junín, Perú',
  schedule: 'Lunes a Sábado · 9:00 a. m. – 7:00 p. m.',
  whatsappNumber: '', // Completar cuando activen el número comercial (ej. '51999999999')
  whatsappDisplay: 'Número comercial próximamente',
  instagram: '', // Completar cuando creen la cuenta (ej. '@elixiaykalari')
  tiktok: '', // Completar cuando creen la cuenta
  facebook: '', // Completar cuando creen la página
};

/**
 * Datos públicos de la Tarjeta Digital de Docencia (accesible directo en #docencia).
 * Exclusivamente docencia — sin mezclar otras líneas de negocio.
 */
export const PUBLIC_TEACHING_CARD: PublicTeachingCard = {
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
  modalities: 'Clases presenciales en San Ramón y virtuales en vivo',
  phoneDisplay: 'Número docente por activar',
  whatsappNumber: '',
  email: 'cesarfloreznieto@gmail.com',
  location: 'Jr. Pardo 330, San Ramón — Chanchamayo',
  schedule: 'Horarios flexibles · Previa coordinación',
};

export const DIVISION_STYLES: Record<
  BrandDivision,
  {
    name: string;
    eyebrow: string;
    headline: string;
    description: string;
    accentHex: string;
    softBg: string;
  }
> = {
  elixia: {
    name: 'Elixia & Kalari',
    eyebrow: 'Bienestar natural',
    headline: 'Vuelve a nacer.',
    description: 'Zumo de noni artesanal y fórmulas botánicas pensadas para tu bienestar diario.',
    accentHex: '#1C3A2E',
    softBg: '#F2F6F3',
  },
  decor: {
    name: 'Kalari Decor',
    eyebrow: 'Decoración de gran formato',
    headline: 'Flores gigantes, madera, iluminación, disfraces e insumos.',
    description:
      'Cinco líneas creativas en un solo lugar: flores y plantas gigantes, mobiliario y artículos de madera, decoraciones con iluminación eléctrica, alquiler de disfraces e insumos.',
    accentHex: '#8E3E35',
    softBg: '#FAF3F2',
  },
  aprende: {
    name: 'Kalari Aprende',
    eyebrow: 'Formación práctica',
    headline: 'Aprende con claridad y práctica real.',
    description:
      'Clases personalizadas en datos, finanzas y sistemas, junto a talleres presenciales de flores gigantes y manualidades.',
    accentHex: '#1D3557',
    softBg: '#F2F5FA',
  },
};
