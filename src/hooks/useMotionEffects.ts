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
 * Actualiza --scroll-progress (0..1) en una barra de progreso GPU (transform: scaleX).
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
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' },
    );

    elements.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [triggerKey]);
}

/**
 * Spotlight magnético para tarjetas Bento (actualiza --mx / --my solo en escritorio/puntero fino).
 */
export function handleSpotlightMove(e: MouseEvent<HTMLElement>) {
  if (!supportsFinePointer()) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}px`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}px`);
}

/**
 * Seguimiento 3D suave del escenario Hero (desactivado automáticamente en pantallas táctiles).
 */
export function useStage3DRef() {
  const stageRef = useRef<HTMLButtonElement | null>(null);

  const onMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!supportsFinePointer() || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    stageRef.current.style.setProperty('--ry-hover', `${(nx * 5).toFixed(2)}deg`);
    stageRef.current.style.setProperty('--rx-hover', `${(-ny * 3.5).toFixed(2)}deg`);
    stageRef.current.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    stageRef.current.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  const onMouseLeave = () => {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--ry-hover', '0deg');
    stageRef.current.style.setProperty('--rx-hover', '0deg');
  };

  return { stageRef, onMouseMove, onMouseLeave };
}
