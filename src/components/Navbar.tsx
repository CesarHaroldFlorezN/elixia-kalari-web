import { useState } from 'react';
import {
  FileText,
  GraduationCap,
  Home,
  IdCard,
  Leaf,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import type { ActiveTab, BusinessConfig } from '../types';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  config: BusinessConfig;
  pendingConfigCount: number;
}

export function Navbar({ activeTab, onSelectTab, config, pendingConfigCount }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ActiveTab; label: string; icon: typeof Home; highlight?: boolean }[] = [
    { id: 'inicio', label: 'Inicio', icon: Home },
    { id: 'elixia', label: 'Elixia & Kalari', icon: Leaf },
    { id: 'decor', label: 'Kalari Decor', icon: Sparkles },
    { id: 'aprende', label: 'Kalari Aprende', icon: GraduationCap },
    { id: 'pedidos', label: 'Órdenes PDF', icon: FileText, highlight: true },
    { id: 'tarjeta', label: 'Tarjeta Docencia', icon: IdCard },
  ];

  const handleNav = (id: ActiveTab) => {
    onSelectTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5DFD3] bg-[#FAF8F4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Marca */}
        <button
          type="button"
          onClick={() => handleNav('inicio')}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-85"
        >
          <BrandMark division="parent" className="h-9 w-9 shrink-0 shadow-xs" />
          <div className="leading-tight">
            <span className="font-serif-editorial block text-xl font-bold tracking-tight text-[#1C3A2E]">
              {config.parentBrand}
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#706B60] uppercase">
              {config.slogan} · San Ramón
            </span>
          </div>
        </button>

        {/* Navegación escritorio */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            if (item.highlight) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`ml-1 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#8E3E35] text-white shadow-sm'
                      : 'border border-[#8E3E35]/30 bg-[#8E3E35]/8 text-[#8E3E35] hover:bg-[#8E3E35] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1C3A2E] text-[#FAF8F4]'
                    : 'text-[#3F4541] hover:bg-[#EFE9DC] hover:text-[#1C3A2E]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleNav('config')}
            title="Configuración del negocio (WhatsApp, redes, RUC)"
            className={`relative ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
              activeTab === 'config'
                ? 'bg-[#1F2421] text-white'
                : 'border border-[#DDD5C7] bg-white text-[#4A4E4B] hover:border-[#1C3A2E]/40 hover:text-[#1C3A2E]'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Configurar</span>
            {pendingConfigCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C69B4B] px-1 text-[10px] font-bold text-white">
                {pendingConfigCount}
              </span>
            )}
          </button>
        </nav>

        {/* Botón menú móvil */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => handleNav('pedidos')}
            className="inline-flex items-center gap-1 rounded-full bg-[#8E3E35] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <FileText className="h-3.5 w-3.5" />
            Orden PDF
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD5C7] bg-white text-[#1C3A2E]"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {mobileOpen && (
        <div className="border-t border-[#E5DFD3] bg-[#FAF8F4] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#1C3A2E] text-white'
                      : 'border border-[#E5DFD3] bg-white text-[#2F3531]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('config')}
              className={`col-span-2 flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold ${
                activeTab === 'config'
                  ? 'bg-[#1F2421] text-white'
                  : 'border border-[#E5DFD3] bg-white text-[#2F3531]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Configurar WhatsApp, redes y RUC
              </span>
              {pendingConfigCount > 0 && (
                <span className="rounded-full bg-[#C69B4B] px-2 py-0.5 text-[10px] font-bold text-white">
                  {pendingConfigCount} por completar
                </span>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
