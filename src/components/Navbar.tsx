import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MapPin, Menu, X } from 'lucide-react';
import type { PublicSiteConfig, PublicTab } from '../types';
import { useReadingProgress } from '../hooks/useMotionEffects';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeTab: PublicTab;
  onSelectTab: (tab: PublicTab) => void;
  config: PublicSiteConfig;
}

const NAV_LINKS: { id: PublicTab; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'elixia', label: 'Elixia & Kalari' },
  { id: 'decor', label: 'Kalari Decor' },
  { id: 'aprende', label: 'Kalari Aprende' },
];

export function Navbar({ activeTab, onSelectTab, config }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const navContainerRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState({ x: 0, width: 0, visible: false });

  useReadingProgress(progressRef);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Indicador deslizante (shared-layout pill) a 60fps usando transform
  const updatePill = () => {
    const container = navContainerRef.current;
    const activeBtn = btnRefs.current[activeTab];
    if (!container || !activeBtn) {
      setPillStyle((prev) => ({ ...prev, visible: false }));
      return;
    }
    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    setPillStyle({
      x: bRect.left - cRect.left,
      width: bRect.width,
      visible: true,
    });
  };

  useLayoutEffect(() => {
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeTab]);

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
      }, 120);
    } else {
      document.getElementById('visitanos')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-black/[0.08] bg-white/85 shadow-[0_4px_24px_rgba(0,0,0,0.03)] backdrop-blur-xl'
          : 'border-b border-black/[0.04] bg-white/75 backdrop-blur-md'
      }`}
    >
      {/* Barra superior de progreso de lectura (GPU scaleX) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent">
        <div
          ref={progressRef}
          className="reading-progress h-full w-full bg-gradient-to-r from-[#1C3A2E] via-[#C69B4B] to-[#8E3E35]"
        />
      </div>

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

        {/* Navegación con pill deslizante GPU */}
        <nav
          ref={navContainerRef}
          className="relative hidden items-center rounded-full bg-[#F5F5F7]/80 p-1 md:flex"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-xs transition-[transform,opacity] duration-300 will-change-transform"
            style={{
              width: `${pillStyle.width}px`,
              transform: `translate3d(${pillStyle.x}px, 0, 0)`,
              opacity: pillStyle.visible ? 1 : 0,
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          {NAV_LINKS.map((link) => {
            const active = activeTab === link.id;
            return (
              <button
                key={link.id}
                ref={(el) => {
                  btnRefs.current[link.id] = el;
                }}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`relative z-10 rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 ${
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
            className="cta-shimmer hidden items-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-1.5 text-xs font-medium text-white transition-transform duration-300 hover:scale-[1.03] hover:bg-black md:inline-flex"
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

      {/* Menú móvil con entrada animada */}
      {mobileOpen && (
        <div className="view-enter border-t border-black/[0.06] bg-white px-6 py-5 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`rounded-2xl px-3.5 py-2.5 text-left text-base font-medium transition-colors ${
                  activeTab === link.id
                    ? 'bg-[#F5F5F7] text-[#1D1D1F]'
                    : 'text-[#6E6E73] hover:bg-[#FAF8F4]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleScrollLocation}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] py-3 text-xs font-medium text-white"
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
