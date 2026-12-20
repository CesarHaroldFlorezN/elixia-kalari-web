export type BrandDivision = 'elixia' | 'decor' | 'aprende';

export type DecorSubcategory = 'todos' | 'flores-plantas' | 'disfraces' | 'insumos';

export type PaymentMethod = 'Yape' | 'Plin' | 'Efectivo' | 'Transferencia bancaria' | 'Por definir';

export type OrderStatus = 'Adelanto recibido' | 'Pagado completo' | 'Entregado' | 'Cotización' | 'Anulado';

export type SunatDocType = 'Pendiente emitir en SUNAT SOL' | 'Boleta Electrónica' | 'Factura Electrónica' | 'No requiere aún';

export type ActiveTab = 'inicio' | 'elixia' | 'decor' | 'aprende' | 'pedidos' | 'tarjeta' | 'config';

export interface BusinessConfig {
  parentBrand: string;
  slogan: string;
  address: string;
  city: string;
  whatsappNumber: string; // formato internacional sin +, ej. 51999999999
  whatsappDisplay: string;
  ruc: string;
  businessLegalName: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  websiteUrl: string;
  schedule: string;
  ordersPin: string;
}

export interface CatalogItem {
  id: string;
  division: BrandDivision;
  subcategory?: Exclude<DecorSubcategory, 'todos'>;
  name: string;
  subtitle: string;
  price: number;
  priceNote?: string;
  isReferencePrice?: boolean;
  status: 'Disponible' | 'Bajo pedido' | 'Próximamente';
  includes: string[];
  excludes: string[];
  accentTag?: string;
  visualTone: 'emerald' | 'terracotta' | 'gold' | 'indigo' | 'sage' | 'rose';
}

export interface OrderLineItem {
  id: string;
  name: string;
  specifications: string; // qué incluye exactamente (especie, tallos, follaje, colores)
  quantity: number;
  unitPrice: number;
}

export interface PresaleOrder {
  id: string;
  orderNumber: string; // KD-2026-0001, KA-2026-0001, EK-2026-0001
  division: BrandDivision;
  issueDate: string; // YYYY-MM-DD
  deliveryDate: string; // YYYY-MM-DD
  deliveryTime: string;
  deliveryMode: 'Recojo en local (Jr. Pardo 330)' | 'Delivery / Envío coordinado' | 'Virtual / Online';
  customerName: string;
  customerDoc: string; // DNI o RUC
  customerPhone: string;
  items: OrderLineItem[];
  excludesList: string[];
  customNotes: string;
  depositAmount: number;
  depositDate: string;
  paymentMethod: PaymentMethod;
  operationRef: string;
  status: OrderStatus;
  sunatDocType: SunatDocType;
  sunatDocNumber: string;
  createdAt: string;
}

export interface TeachingCardConfig {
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
  qrTargetUrl: string;
  theme: 'indigo-gold' | 'ivory-classic';
}
