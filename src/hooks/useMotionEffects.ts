import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';

function supportsFinePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Actualiza --scroll-progress (0..1) sincronizado al vsync nativo (60/120/144Hz vía rAF).
 */
export function useReadingProgress(barRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.setProperty('--scroll-progress', ratio.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [barRef]);
}

/**
 * Scroll Reveal escalonado (dispara una sola vez por elemento).
 * Respeta prefers-reduced-motion revelando inmediatamente si está activo.
 */
export function useScrollReveal(triggerKey: string) {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal-item'));
    if (elements.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' },
    );

    elements.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [triggerKey]);
}

// Cola coalescida a 1 escritura por frame vsync (120Hz/144Hz sin thrashing en ratones de alta tasa)
const pendingSpotlights = new Map<HTMLElement, { x: number; y: number }>();
let spotlightRaf = 0;

function flushSpotlights() {
  spotlightRaf = 0;
  pendingSpotlights.forEach(({ x, y }, el) => {
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);
  });
  pendingSpotlights.clear();
}

/**
 * Spotlight magnético sincronizado a vsync 120Hz/144Hz (solo escritorio/puntero fino).
 */
export function handleSpotlightMove(e: MouseEvent<HTMLElement>) {
  if (!supportsFinePointer()) return;
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();
  pendingSpotlights.set(target, {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  });
  if (!spotlightRaf) {
    spotlightRaf = window.requestAnimationFrame(flushSpotlights);
  }
}

/**
 * Seguimiento 3D del escenario Hero sincronizado a 120Hz/144Hz vía requestAnimationFrame.
 */
export function useStage3DRef() {
  const stageRef = useRef<HTMLButtonElement | null>(null);
  const rafRef = useRef<number>(0);
  const latestRef = useRef<{ rx: number; ry: number; mx: number; my: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!supportsFinePointer() || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const nx = mx / rect.width - 0.5;
    const ny = my / rect.height - 0.5;

    latestRef.current = {
      ry: nx * 5,
      rx: -ny * 3.5,
      mx,
      my,
    };

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = 0;
        const el = stageRef.current;
        const data = latestRef.current;
        if (!el || !data) return;
        el.style.setProperty('--ry-hover', `${data.ry.toFixed(2)}deg`);
        el.style.setProperty('--rx-hover', `${data.rx.toFixed(2)}deg`);
        el.style.setProperty('--mx', `${data.mx.toFixed(1)}px`);
        el.style.setProperty('--my', `${data.my.toFixed(1)}px`);
      });
    }
  };

  const onMouseLeave = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--ry-hover', '0deg');
    stageRef.current.style.setProperty('--rx-hover', '0deg');
  };

  return { stageRef, onMouseMove, onMouseLeave };
}
