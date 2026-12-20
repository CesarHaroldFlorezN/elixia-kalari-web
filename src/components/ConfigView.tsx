import { useState } from 'react';
import { Check, CheckCircle2, Circle, Code2, RotateCcw, Save, Settings } from 'lucide-react';
import type { BusinessConfig } from '../types';
import { DEFAULT_BUSINESS_CONFIG } from '../config/siteConfig';

interface ConfigViewProps {
  config: BusinessConfig;
  onChangeConfig: (next: BusinessConfig) => void;
}

export function ConfigView({ config, onChangeConfig }: ConfigViewProps) {
  const [savedToast, setSavedToast] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const update = <K extends keyof BusinessConfig>(key: K, value: BusinessConfig[K]) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const checklist = [
    { label: 'Número de WhatsApp comercial dedicado', done: Boolean(config.whatsappNumber.trim()) },
    { label: 'RUC comercial tramitado', done: Boolean(config.ruc.trim()) },
    { label: 'Cuenta de Instagram creada', done: Boolean(config.instagram.trim()) },
    { label: 'Cuenta de TikTok creada', done: Boolean(config.tiktok.trim()) },
    { label: 'Página de Facebook creada', done: Boolean(config.facebook.trim()) },
    { label: 'URL pública de la web (GitHub Pages / Vercel)', done: Boolean(config.websiteUrl.trim()) },
  ];

  const handleCopyConfigSnippet = async () => {
    const snippet = `export const DEFAULT_BUSINESS_CONFIG: BusinessConfig = ${JSON.stringify(config, null, 2)};`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3A2E]/10 px-3 py-1 text-[11px] font-bold text-[#1C3A2E] uppercase">
              <Settings className="h-3.5 w-3.5" />
              Datos comerciales editables
            </span>
            <h1 className="font-serif-editorial mt-2 text-3xl font-bold text-[#1F2421]">
              Configuración de {config.parentBrand}
            </h1>
            <p className="mt-1 text-xs text-[#5C615D]">
              Apenas actives tu número comercial, redes sociales o RUC, ingrésalos aquí para que se actualicen en toda
              la web, enlaces de WhatsApp y encabezados de los PDFs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onChangeConfig(DEFAULT_BUSINESS_CONFIG);
              setSavedToast(true);
              setTimeout(() => setSavedToast(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C7] px-3.5 py-2 text-xs font-semibold text-[#5C615D] hover:border-[#8E3E35] hover:text-[#8E3E35]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar valores base
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Checklist de pendientes */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#E5DFD3] bg-[#F5F0E6] p-5">
            <h2 className="text-xs font-bold tracking-wider text-[#1C3A2E] uppercase">
              Checklist de lanzamiento
            </h2>
            <p className="mt-1 text-[11px] text-[#5C615D]">
              Estado actual de canales y formalización por completar:
            </p>
            <ul className="mt-4 space-y-2.5">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-start gap-2 text-xs">
                  {item.done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#B0832C]" />
                  )}
                  <span className={item.done ? 'text-[#1C3A2E] line-through' : 'font-medium text-[#3A403C]'}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#E5DFD3] bg-white p-5">
            <h3 className="text-xs font-bold tracking-wider text-[#1C3A2E] uppercase">
              Publicar permanentemente en GitHub
            </h3>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#5C615D]">
              Lo que editas aquí se guarda al instante en este navegador. Cuando quieras que estos datos queden fijos
              para todos tus clientes, copia el bloque y pégalo en{' '}
              <code className="font-mono-code rounded bg-[#FAF8F4] px-1">src/config/siteConfig.ts</code>.
            </p>
            <button
              type="button"
              onClick={handleCopyConfigSnippet}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1C3A2E] px-3.5 py-2 text-xs font-semibold text-[#1C3A2E] hover:bg-[#1C3A2E] hover:text-white"
            >
              {copiedCode ? (
                <>
                  <Check className="h-4 w-4" />
                  Bloque copiado
                </>
              ) : (
                <>
                  <Code2 className="h-4 w-4" />
                  Copiar bloque siteConfig.ts
                </>
              )}
            </button>
          </div>
        </div>

        {/* Formulario */}
        <div className="rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-xs lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Nombre marca matriz</label>
              <input
                type="text"
                value={config.parentBrand}
                onChange={(e) => update('parentBrand', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Eslogan</label>
              <input
                type="text"
                value={config.slogan}
                onChange={(e) => update('slogan', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">
                WhatsApp comercial (dígitos con 51)
              </label>
              <input
                type="text"
                value={config.whatsappNumber}
                onChange={(e) => update('whatsappNumber', e.target.value)}
                placeholder="Ej. 51987654321 (pendiente)"
                className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">
                WhatsApp formato visible
              </label>
              <input
                type="text"
                value={config.whatsappDisplay}
                onChange={(e) => update('whatsappDisplay', e.target.value)}
                placeholder="Ej. +51 987 654 321"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">RUC (cuando esté listo)</label>
              <input
                type="text"
                value={config.ruc}
                onChange={(e) => update('ruc', e.target.value)}
                placeholder="Ej. 10XXXXXXXXX (por tramitar)"
                className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Horario del local</label>
              <input
                type="text"
                value={config.schedule}
                onChange={(e) => update('schedule', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Dirección del local</label>
              <input
                type="text"
                value={config.address}
                onChange={(e) => update('address', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Ciudad / Región</label>
              <input
                type="text"
                value={config.city}
                onChange={(e) => update('city', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Instagram</label>
              <input
                type="text"
                value={config.instagram}
                onChange={(e) => update('instagram', e.target.value)}
                placeholder="@elixiaykalari (por crear)"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">TikTok</label>
              <input
                type="text"
                value={config.tiktok}
                onChange={(e) => update('tiktok', e.target.value)}
                placeholder="@elixiaykalari (por crear)"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">Facebook</label>
              <input
                type="text"
                value={config.facebook}
                onChange={(e) => update('facebook', e.target.value)}
                placeholder="Elixia & Kalari (por crear)"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A403C]">
                PIN opcional para Órdenes PDF (vacío = libre)
              </label>
              <input
                type="text"
                value={config.ordersPin}
                onChange={(e) => update('ordersPin', e.target.value)}
                placeholder="Ej. 2026 (opcional)"
                className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#3A403C]">
                URL pública de la web (al desplegar)
              </label>
              <input
                type="url"
                value={config.websiteUrl}
                onChange={(e) => update('websiteUrl', e.target.value)}
                placeholder="https://cesarharoldflorezn.github.io/elixia-kalari-web/"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#F0EAE0] pt-4">
            <span className="text-xs text-emerald-700">
              {savedToast ? '✓ Cambios guardados localmente' : 'Guardado automático en este dispositivo'}
            </span>
            <button
              type="button"
              onClick={() => {
                setSavedToast(true);
                setTimeout(() => setSavedToast(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C3A2E] px-5 py-2.5 text-xs font-bold text-white hover:opacity-92"
            >
              <Save className="h-4 w-4" />
              Confirmar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
