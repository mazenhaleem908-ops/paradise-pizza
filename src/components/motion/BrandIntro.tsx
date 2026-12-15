import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RESTAURANT_CONFIG } from '../../config/restaurantConfig';
import { Language } from '../../types/restaurant';
import { useDeviceCapabilities } from './useDeviceCapabilities';

const INTRO_KEY = 'paradise_intro_seen_v1';

interface BrandIntroProps {
  lang: Language;
  introSettled: boolean;
  onSettled: () => void;
}

/**
 * Elegant, short, skippable preloader featuring the authentic Paradise logo.
 * Runs once per browser session (< 1s), supports immediate Skip click or Escape,
 * and hands off its brand lockup cleanly into the Navbar via shared layoutId.
 */
export function BrandIntro({ lang, introSettled, onSettled }: BrandIntroProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const [hasSeenBefore] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return sessionStorage.getItem(INTRO_KEY) === '1';
    } catch {
      return true;
    }
  });

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    onSettledRef.current();
  }, []);

  useEffect(() => {
    if (introSettled) return;

    if (hasSeenBefore || prefersReducedMotion) {
      dismiss();
      return;
    }

    const timer = window.setTimeout(dismiss, 750);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [introSettled, hasSeenBefore, prefersReducedMotion, dismiss]);

  const isVisible = !introSettled && !hasSeenBefore && !prefersReducedMotion;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'جاري تحميل باراديز' : 'Loading Paradise'}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFF8EF] px-6 text-[#171717]"
        >
          {/* Authentic Paradise Logo & Wordmark sharing layoutId with Navbar */}
          <motion.div
            layoutId="paradise-brand-wordmark"
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4 text-center"
          >
            <img
              src={RESTAURANT_CONFIG.brand.logoPath}
              alt={lang === 'ar' ? RESTAURANT_CONFIG.brand.nameAr : RESTAURANT_CONFIG.brand.nameEn}
              className="h-20 w-20 sm:h-24 sm:w-24 object-contain"
            />
            <span className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#C83225]">
              {lang === 'ar' ? RESTAURANT_CONFIG.brand.shortAr : RESTAURANT_CONFIG.brand.shortEn}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.72 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            className="mt-2 text-xs sm:text-sm font-medium text-[#A3241A]"
          >
            {lang === 'ar' ? 'الطعم الأصلي — الزقازيق · أبو حماد' : 'The Original Taste — Zagazig · Abu Hammad'}
          </motion.p>

          {/* Compositor-only progress hairline */}
          <div className="mt-6 h-0.5 w-44 overflow-hidden rounded-full bg-[#171717]/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: lang === 'ar' ? 'right' : 'left' }}
              className="h-full w-full bg-[#C83225]"
            />
          </div>

          {/* Explicit Accessible Skip Button */}
          <button
            type="button"
            onClick={dismiss}
            className="mt-8 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#171717]/20 px-4 py-2 text-xs font-semibold text-[#171717]/80 hover:border-[#E9A83B] hover:text-[#C83225] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
          >
            {lang === 'ar' ? 'تخطي' : 'Skip'}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
