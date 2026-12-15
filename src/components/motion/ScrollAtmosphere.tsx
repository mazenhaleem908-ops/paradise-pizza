import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useDeviceCapabilities } from './useDeviceCapabilities';

/**
 * ScrollAtmosphere: smoothly cross-fades compositor-only opacity layers
 * between Charcoal (#171717) -> Cream (#FFF8EF) -> Tomato (#5C1812) -> Charcoal (#171717)
 */
export function ScrollAtmosphere({ enabled }: { enabled: boolean }) {
  const { prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();
  const { scrollYProgress } = useScroll();

  // Tomato warmth rises during the Oven/Menu mid-page transition and fades back to cream/charcoal
  const tomatoOpacity = useTransform(scrollYProgress, [0.18, 0.34, 0.56, 0.74], [0, 0.08, 0.12, 0]);
  const charcoalTintOpacity = useTransform(scrollYProgress, [0.76, 0.94], [0, 0.06]);

  if (!enabled || prefersReducedMotion || isLowEndDevice) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        style={{ opacity: tomatoOpacity }}
        className="absolute inset-0 bg-[#C83225]"
      />
      <motion.div
        style={{ opacity: charcoalTintOpacity }}
        className="absolute inset-0 bg-[#171717]"
      />
    </div>
  );
}

/**
 * DarkGrainOverlay: subtle analog texture over dark charcoal surfaces
 */
export function DarkGrainOverlay() {
  const { isLowEndDevice } = useDeviceCapabilities();
  if (isLowEndDevice) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-overlay"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      }}
    />
  );
}

/**
 * HeroWarmGlow: desktop-only warm oven glow following mouse cursor via transform
 */
export function HeroWarmGlow() {
  const { canHoverDesktop, prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();
  const active = canHoverDesktop && !prefersReducedMotion && !isLowEndDevice;
  const glowRef = useRef<HTMLDivElement | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const sx = useSpring(mx, { stiffness: 110, damping: 24 });
  const sy = useSpring(my, { stiffness: 110, damping: 24 });

  useEffect(() => {
    if (!active) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const parentRect = glowRef.current?.parentElement?.getBoundingClientRect();
      if (!parentRect) return;
      mx.set(e.clientX - parentRect.left);
      my.set(e.clientY - parentRect.top);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [active, mx, my]);

  if (!active) return null;

  return (
    <motion.div
      ref={glowRef}
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl bg-radial from-[#E9A83B] via-[#C83225]/55 to-transparent"
    />
  );
}
