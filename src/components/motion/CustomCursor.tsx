import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { Language } from '../../types/restaurant';
import { useDeviceCapabilities } from './useDeviceCapabilities';

interface CustomCursorProps {
  lang: Language;
  enabled: boolean;
}

export function CustomCursor({ lang, enabled }: CustomCursorProps) {
  const { canHoverDesktop, prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();
  const active = enabled && canHoverDesktop && !prefersReducedMotion && !isLowEndDevice;

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const smoothX = useSpring(mouseX, { stiffness: 450, damping: 32, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 450, damping: 32, mass: 0.4 });

  const [cursorMode, setCursorMode] = useState<'default' | 'order' | 'view'>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest('[data-cursor]') as HTMLElement | null;
      const attr = cursorTarget?.getAttribute('data-cursor');
      if (attr === 'order') {
        setCursorMode('order');
      } else if (attr === 'view') {
        setCursorMode('view');
      } else {
        setCursorMode('default');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [active, mouseX, mouseY]);

  if (!active || !visible) return null;

  const isExpanded = cursorMode !== 'default';
  const label =
    cursorMode === 'order'
      ? lang === 'ar'
        ? 'اطلب'
        : 'Order'
      : cursorMode === 'view'
        ? lang === 'ar'
          ? 'عرض'
          : 'View'
        : '';

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
      }}
      className="pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        animate={{
          scale: isExpanded ? 1 : 0.24,
          opacity: isExpanded ? 0.96 : 0.72,
        }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className={`flex h-16 w-16 items-center justify-center rounded-full shadow-md ${
          isExpanded
            ? 'bg-[#C83225] text-white border border-[#E9A83B]/80'
            : 'bg-[#E9A83B] border border-[#171717]/40'
        }`}
      >
        <span
          style={{ opacity: isExpanded ? 1 : 0 }}
          className="font-display text-xs font-extrabold tracking-wide whitespace-nowrap transition-opacity duration-150"
        >
          {label}
        </span>
      </motion.div>
    </motion.div>
  );
}
