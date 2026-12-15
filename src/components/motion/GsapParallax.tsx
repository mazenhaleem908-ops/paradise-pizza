import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReactNode, useEffect, useRef } from 'react';
import { useDeviceCapabilities } from './useDeviceCapabilities';

gsap.registerPlugin(ScrollTrigger);

interface GsapParallaxFrameProps {
  children: ReactNode;
  className?: string;
  /** Vertical travel percentage across scroll range (default 6 -> -6% to +6%) */
  intensity?: number;
}

/**
 * Subtle GSAP ScrollTrigger parallax wrapper for large authentic food photography.
 * Scales inner content slightly (1.08x) so vertical scrubbing never exposes blank edges.
 * Uses lighter intensity on touch mobile devices and disables cleanly on reduced-motion.
 */
export function GsapParallaxFrame({
  children,
  className = '',
  intensity = 7,
}: GsapParallaxFrameProps) {
  const { prefersReducedMotion, isLowEndDevice, isTouchDevice } = useDeviceCapabilities();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const active = !prefersReducedMotion && !isLowEndDevice;
  const effectiveIntensity = isTouchDevice ? Math.max(3, Math.round(intensity * 0.55)) : intensity;

  useEffect(() => {
    if (!active || !wrapperRef.current || !innerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        innerRef.current,
        { yPercent: -effectiveIntensity, scale: 1.09 },
        {
          yPercent: effectiveIntensity,
          scale: 1.09,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, [active, effectiveIntensity]);

  return (
    <div ref={wrapperRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

interface GsapStaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  yOffset?: number;
}

/**
 * GSAP ScrollTrigger section-level staggered entrance for child cards/rows.
 * Animates only compositor properties (y transform & opacity) with safe ScrollTrigger refresh.
 */
export function GsapStaggerGroup({
  children,
  className = '',
  stagger = 0.09,
  yOffset = 22,
}: GsapStaggerGroupProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const groupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !groupRef.current) return;

    const items = Array.from(groupRef.current.children);
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: yOffset },
        {
          opacity: 1,
          y: 0,
          duration: 0.62,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: groupRef.current,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, groupRef);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 200);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [prefersReducedMotion, stagger, yOffset]);

  return (
    <div ref={groupRef} className={className}>
      {children}
    </div>
  );
}
