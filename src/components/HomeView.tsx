import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  IdCard,
  Leaf,
  MapPin,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ActiveTab, BusinessConfig } from '../types';
import { DIVISION_META } from '../config/siteConfig';
import { BrandMark } from './BrandMark';

interface HomeViewProps {
  config: BusinessConfig;
  onNavigate: (tab: ActiveTab) => void;
  onLoadSampleOrder: () => void;
  ordersCount: number;
}

export function HomeView({ config, onNavigate, onLoadSampleOrder, ordersCount }: HomeViewProps) {
  const divisions: {
    id: ActiveTab;
    metaKey: 'elixia' | 'decor' | 'aprende';
    highlights: string[];
    ctaLabel: string;
    icon: typeof Leaf;
  }[] = [
    {
      id: 'elixia',
      metaKey: 'elixia',
      highlights: [
        'Zumo de noni artesanal (producto estrella)',
        'Línea natural: Aceite Mágico, Raíz y Alivio, Shots y Gotas',
        'Identidad orgánica, mística y elegante',
      ],
      ctaLabel: 'Explorar Bienestar',
      icon: Leaf,
    },
    {
      id: 'decor',
      metaKey: 'decor',
      highlights: [
        'Flores y plantas gigantes artesanales (sets desde S/ 250)',
        'Alquiler de disfraces infantiles y adultos',
        'Venta de insumos para flores gigantes y manualidades',
      ],
      ctaLabel: 'Explorar Kalari Decor',
      icon: Sparkles,
    },
    {
      id: 'aprende',
      metaKey: 'aprende',
      highlights: [
        'Excel Avanzado, Power Query, Power BI y Datos',
        'Administración, Finanzas, Contabilidad y Sistemas',
        'Talleres prácticos de flores gigantes y manualidades',
      ],
      ctaLabel: 'Explorar Kalari Aprende',
      icon: GraduationCap,
    },
  ];

  return (
    <div className="space-y-14 pb-16">
      {/* HERO EDITORIAL */}
      <section className="relative overflow-hidden border-b border-[#E5DFD3] bg-gradient-to-br from-[#162E24] via-[#1C3A2E] to-[#264A3B] text-[#FAF8F4]">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #C69B4B 0%, transparent 45%), radial-gradient(circle at 82% 75%, #D9B675 0%, transparent 40%)',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C69B4B]/45 bg-[#C69B4B]/15 px-3.5 py-1.5 text-xs font-medium text-[#F3DDA8]">
              <MapPin className="h-3.5 w-3.5" />
              {config.address} · {config.city}
            </div>

            <div className="space-y-3">
              <h1 className="font-serif-editorial text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-6xl">
                {config.parentBrand}
                <span className="mt-1 block text-2xl font-normal text-[#E7C98A] italic sm:text-3xl">
                  «{config.slogan}»
                </span>
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#E3E7E2] sm:text-base">
                Un solo ecosistema en San Ramón que integra <strong>bienestar natural</strong>,{' '}
                <strong>decoración artesanal de gran formato</strong> (flores y plantas gigantes, insumos y
                alquiler de disfraces) y <strong>formación práctica</strong>.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('decor')}
                className="inline-flex items-center gap-2 rounded-full bg-[#C69B4B] px-5 py-3 text-sm font-semibold text-[#172820] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-[#D5AB5B]"
              >
                Ver catálogo Kalari Decor
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onLoadSampleOrder}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <FileText className="h-4 w-4 text-[#F3DDA8]" />
                Generar Orden de Pedido PDF
              </button>
            </div>
          </div>

          {/* Panel lateral operativo */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/8 p-6 backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-[#F3DDA8] uppercase">
                  Panel listo para trabajar
                </span>
                <span className="rounded-full bg-[#C69B4B]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#F3DDA8]">
                  {ordersCount} {ordersCount === 1 ? 'orden guardada' : 'órdenes guardadas'}
                </span>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onLoadSampleOrder}
                  className="group flex w-full items-start gap-3.5 rounded-2xl border border-white/12 bg-white/10 p-4 text-left transition-all hover:border-[#C69B4B]/60 hover:bg-white/15"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8E3E35] text-white">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        Generador de Preventa / Orden PDF
                      </p>
                      <ArrowRight className="h-4 w-4 text-[#F3DDA8] transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#D8E0DB]">
                      Incluye plantilla lista del pedido de <strong>2 paquetes de 7 lirios (S/ 500 · adelanto S/ 250)</strong> con
                      bloque anti-confusiones «NO incluye».
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('tarjeta')}
                  className="group flex w-full items-start gap-3.5 rounded-2xl border border-white/12 bg-white/10 p-4 text-left transition-all hover:border-[#C69B4B]/60 hover:bg-white/15"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#23395B] text-white">
                    <IdCard className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        Tarjeta Personal de Docencia (César)
                      </p>
                      <ArrowRight className="h-4 w-4 text-[#F3DDA8] transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#D8E0DB]">
                      Exclusiva de docencia: vista digital con botón Guardar Contacto (.vcf), QR y PDF listo para imprenta
                      (9×5 cm y pliego A4).
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('config')}
                  className="group flex w-full items-center justify-between rounded-2xl border border-dashed border-[#C69B4B]/45 bg-[#12261E]/60 px-4 py-3 text-left transition-colors hover:bg-[#12261E]"
                >
                  <span className="flex items-center gap-2.5 text-xs font-medium text-[#EFE6D2]">
                    <Settings className="h-4 w-4 text-[#C69B4B]" />
                    Completar WhatsApp, Instagram, TikTok, Facebook y RUC cuando estén listos
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C69B4B]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LAS 3 MARCAS DEL ECOSISTEMA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold tracking-widest text-[#8E3E35] uppercase">
              Arquitectura de marca
            </span>
            <h2 className="font-serif-editorial mt-1 text-3xl font-bold text-[#1C3A2E] sm:text-4xl">
              Tres marcas, un mismo estándar de claridad
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#5C615D]">
            Cada división cuenta con su propio catálogo transparente («qué incluye» y «qué no incluye») conectado al
            generador de constancias PDF.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {divisions.map((div) => {
            const meta = DIVISION_META[div.metaKey];
            return (
              <article
                key={div.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <BrandMark division={div.metaKey} className="h-12 w-12" />
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      Serie {meta.prefix}-2026
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-2xl font-bold text-[#1F2421]">
                    {meta.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-[#8E7342] uppercase">
                    {meta.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#525854]">{meta.description}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-[#F0EAE0] pt-4">
                    {div.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-[#3A403C]">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: meta.primaryHex }}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(div.id)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92"
                  style={{ backgroundColor: meta.primaryHex }}
                >
                  {div.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* TRANSPARENCIA EN PREVENTAS Y LOCAL */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#E5DFD3] bg-[#F5F0E6] p-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#8E3E35]">
              <ShieldCheck className="h-4 w-4" />
              Ventas sin malentendidos
            </div>
            <h3 className="font-serif-editorial mt-3 text-2xl font-bold text-[#1C3A2E] sm:text-3xl">
              Por qué cada pedido lleva Orden de Reserva en PDF
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4C524E]">
              Cada adelanto queda respaldado por escrito con el detalle exacto de cantidades, materiales, qué{' '}
              <strong>no incluye</strong>, monto recibido y saldo pendiente, más la leyenda legal que lo diferencia de
              la Boleta o Factura Electrónica emitida en SUNAT SOL.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { step: '01', title: 'Detallas el paquete', desc: 'Ej. 2×7 lirios = 14 lirios, 14 palos y 2 follajes.' },
                { step: '02', title: 'Aclaras exclusiones', desc: 'Se marca visible qué no incluye (sin supuestos regalos).' },
                { step: '03', title: 'PDF + «Conforme»', desc: 'Envías PDF y resumen por WhatsApp antes de producir.' },
              ].map((s) => (
                <div key={s.step} className="rounded-2xl border border-[#E5DFD3] bg-white p-4">
                  <span className="font-mono-code text-xs font-semibold text-[#C69B4B]">{s.step}</span>
                  <p className="mt-1 text-xs font-bold text-[#1F2421]">{s.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5C615D]">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#E5DFD3] bg-white p-7 lg:col-span-5">
            <div>
              <span className="text-xs font-semibold tracking-widest text-[#1C3A2E] uppercase">
                Nuestro espacio físico
              </span>
              <h3 className="font-serif-editorial mt-1 text-2xl font-bold text-[#1F2421]">
                {config.address}, San Ramón
              </h3>
              <p className="mt-2 text-sm text-[#525854]">{config.city}</p>

              <div className="mt-5 space-y-3 border-t border-[#F0EAE0] pt-4 text-xs text-[#3F4541]">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#C69B4B]" />
                  <span>{config.schedule}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#C69B4B]" />
                  <span>Recojo de pedidos, alquiler de disfraces, venta de insumos y clases presenciales</span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-[#FAF8F4] p-4">
              <p className="text-[11px] font-semibold tracking-wide text-[#706B60] uppercase">
                Canales digitales
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-[#E5DFD3] bg-white px-3 py-1 text-[#3F4541]">
                  WhatsApp: {config.whatsappNumber ? config.whatsappDisplay : 'Por activar'}
                </span>
                <span className="rounded-full border border-[#E5DFD3] bg-white px-3 py-1 text-[#3F4541]">
                  IG: {config.instagram || 'Por crear'}
                </span>
                <span className="rounded-full border border-[#E5DFD3] bg-white px-3 py-1 text-[#3F4541]">
                  TikTok: {config.tiktok || 'Por crear'}
                </span>
                <span className="rounded-full border border-[#E5DFD3] bg-white px-3 py-1 text-[#3F4541]">
                  FB: {config.facebook || 'Por crear'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
