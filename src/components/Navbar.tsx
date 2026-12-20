import { useState } from 'react';
import { MapPin, Menu, X } from 'lucide-react';
import type { PublicSiteConfig, PublicTab } from '../types';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeTab: PublicTab;
  onSelectTab: (tab: PublicTab) => void;
  config: PublicSiteConfig;
}

export function Navbar({ activeTab, onSelectTab, config }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links: { id: PublicTab; label: string }[] = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'elixia', label: 'Elixia & Kalari' },
    { id: 'decor', label: 'Kalari Decor' },
    { id: 'aprende', label: 'Kalari Aprende' },
  ];

  const handleNav = (tab: PublicTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollLocation = () => {
    setMobileOpen(false);
    if (activeTab !== 'inicio') {
      onSelectTab('inicio');
      setTimeout(() => {
        document.getElementById('visitanos')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById('visitanos')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/82 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('inicio')}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-75"
        >
          <BrandMark division="parent" className="h-7 w-7" />
          <span className="text-sm font-semibold tracking-tight text-[#1D1D1F]">
            {config.parentBrand}
          </span>
        </button>

        {/* Navegación limpia estilo Apple */}
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => {
            const active = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`text-xs font-medium transition-colors ${
                  active ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleScrollLocation}
            className="hidden items-center gap-1.5 rounded-full bg-[#1D1D1F] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-black md:inline-flex"
          >
            <MapPin className="h-3.5 w-3.5" />
            Visítanos
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Abrir menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F] hover:bg-black/5 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil limpio */}
      {mobileOpen && (
        <div className="border-t border-black/[0.06] bg-white px-6 py-5 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`text-left text-base font-medium ${
                  activeTab === link.id ? 'text-[#1D1D1F]' : 'text-[#6E6E73]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleScrollLocation}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] py-2.5 text-xs font-medium text-white"
            >
              <MapPin className="h-3.5 w-3.5" />
              {config.address}, San Ramón
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
