import { motion, useScroll, useTransform } from 'motion/react';
import { RefObject } from 'react';
import { Language } from '../../types/restaurant';
import { useDeviceCapabilities } from './useDeviceCapabilities';

interface HeroParallaxIngredientsProps {
  heroRef: RefObject<HTMLElement | null>;
}

/**
 * 3-depth-layer custom brand-colored inline SVG ingredients (Zero emojis)
 * Basil leaves (#3D7A47), Tomato slices (#C83225), Black olives (#171717 / #E9A83B),
 * Bell peppers (#E9A83B), and Flour dust (#FFF8EF).
 */
export function HeroParallaxIngredients({ heroRef }: HeroParallaxIngredientsProps) {
  const { prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // 3 distinct parallax speeds (GPU transform only)
  const layerSlowY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const layerMidY = useTransform(scrollYProgress, [0, 1], [0, -76]);
  const layerFastY = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const rotateGentle = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const rotateReverse = useTransform(scrollYProgress, [0, 1], [0, -22]);

  if (prefersReducedMotion || isLowEndDevice) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Layer 1 (Back / Slow): Flour dust speckles & faint pepper rings */}
      <motion.div style={{ y: layerSlowY }} className="absolute inset-0">
        <svg className="h-full w-full opacity-35" viewBox="0 0 1200 700" fill="none">
          <circle cx="95" cy="110" r="2.2" fill="#FFF8EF" fillOpacity="0.6" />
          <circle cx="145" cy="138" r="1.4" fill="#FFF8EF" fillOpacity="0.45" />
          <circle cx="195" cy="88" r="1.8" fill="#E9A83B" fillOpacity="0.45" />
          <circle cx="620" cy="70" r="2.5" fill="#FFF8EF" fillOpacity="0.5" />
          <circle cx="655" cy="105" r="1.5" fill="#FFF8EF" fillOpacity="0.35" />
          <circle cx="1090" cy="145" r="2.2" fill="#FFF8EF" fillOpacity="0.55" />
          <circle cx="1140" cy="190" r="1.6" fill="#E9A83B" fillOpacity="0.4" />
          <circle cx="520" cy="520" r="2.1" fill="#FFF8EF" fillOpacity="0.45" />
          <circle cx="880" cy="600" r="2.4" fill="#FFF8EF" fillOpacity="0.4" />
          {/* Golden Bell Pepper Ring */}
          <path
            d="M110 470c16-10 34-4 40 12 6 16-4 32-20 38-16 6-34-4-38-20-3-12 4-22 18-30Z"
            stroke="#E9A83B"
            strokeWidth="5"
            strokeOpacity="0.35"
          />
          <path
            d="M1070 84c14-8 28-2 33 11 5 13-3 27-16 32-13 5-28-3-32-16-2-10 3-19 15-27Z"
            stroke="#3D7A47"
            strokeWidth="5"
            strokeOpacity="0.4"
          />
        </svg>
      </motion.div>

      {/* Layer 2 (Mid): Tomato slices & Olive rings */}
      <motion.div
        style={{ y: layerMidY, rotate: rotateGentle }}
        className="absolute inset-0 hidden sm:block"
      >
        {/* Tomato slice top-start */}
        <svg
          className="absolute top-14 start-[4%] h-14 w-14 opacity-50"
          viewBox="0 0 64 64"
          fill="none"
        >
          <circle cx="32" cy="32" r="26" fill="#C83225" />
          <circle cx="32" cy="32" r="21" stroke="#FFF8EF" strokeOpacity="0.4" strokeWidth="2.5" />
          <ellipse cx="24" cy="24" rx="5" ry="3" transform="rotate(-30 24 24)" fill="#FFF8EF" fillOpacity="0.55" />
          <ellipse cx="40" cy="24" rx="5" ry="3" transform="rotate(30 40 24)" fill="#FFF8EF" fillOpacity="0.55" />
          <ellipse cx="24" cy="40" rx="5" ry="3" transform="rotate(30 24 40)" fill="#FFF8EF" fillOpacity="0.55" />
          <ellipse cx="40" cy="40" rx="5" ry="3" transform="rotate(-30 40 40)" fill="#FFF8EF" fillOpacity="0.55" />
        </svg>

        {/* Olive ring bottom-end */}
        <motion.svg
          animate={{ y: [-4, 4, -4], rotate: [-4, 4, -4] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-24 end-[4%] h-10 w-10 opacity-65"
          viewBox="0 0 48 48"
          fill="none"
        >
          <circle cx="24" cy="24" r="14" stroke="#2D2A27" strokeWidth="9" />
          <circle cx="24" cy="24" r="18" stroke="#E9A83B" strokeOpacity="0.3" strokeWidth="1.5" />
        </motion.svg>
      </motion.div>

      {/* Layer 3 (Front / Fast): Basil leaves */}
      <motion.div
        style={{ y: layerFastY, rotate: rotateReverse }}
        className="absolute inset-0 hidden md:block"
      >
        <motion.svg
          animate={{ y: [-5, 5, -5], rotate: [2, -3, 2] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-24 end-[46%] h-12 w-12 opacity-60"
          viewBox="0 0 60 60"
          fill="none"
        >
          <path
            d="M12 46C14 23 30 12 50 10C48 30 37 46 12 46Z"
            fill="#3D7A47"
          />
          <path
            d="M14 44C26 32 36 22 48 12"
            stroke="#E9A83B"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </motion.svg>

        <motion.svg
          animate={{ y: [4, -4, 4], rotate: [-2, 3, -2] }}
          transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-20 start-[44%] h-10 w-10 opacity-50"
          viewBox="0 0 60 60"
          fill="none"
        >
          <path
            d="M10 38C18 18 35 12 52 16C44 36 29 45 10 38Z"
            fill="#3D7A47"
          />
          <path
            d="M13 37C26 28 37 22 49 18"
            stroke="#FFF8EF"
            strokeOpacity="0.35"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </motion.svg>
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked Cheese Pull widget inside Hero:
 * A single Paradise slice separates and lifts from the pizza as you scroll,
 * stretching melted SVG mozzarella strands until snapping cleanly.
 */
export function PizzaSlicePull({
  heroRef,
  lang,
}: {
  heroRef: RefObject<HTMLElement | null>;
  lang: Language;
}) {
  const { prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Slice pulls out along diagonal axis
  const sliceX = useTransform(scrollYProgress, [0, 0.55, 0.85], [0, 26, 38]);
  const sliceY = useTransform(scrollYProgress, [0, 0.55, 0.85], [0, -24, -36]);
  const sliceRotate = useTransform(scrollYProgress, [0, 0.65], [0, 8]);

  // Cheese pull stretches from 0 -> 1 between 0.05..0.55 then snaps cleanly after 0.62
  const cheeseScale = useTransform(scrollYProgress, [0.02, 0.45, 0.62, 0.72], [0.15, 1.15, 1.3, 0.2]);
  const cheeseOpacity = useTransform(scrollYProgress, [0.02, 0.14, 0.58, 0.68], [0, 0.95, 0.9, 0]);

  return (
    <div className="relative flex items-center justify-between gap-4 rounded-xl border border-[#E9A83B]/25 bg-[#1D1B19] px-4 py-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-[#E9A83B]">
          {lang === 'ar' ? 'خلطة الجبنة الثلاثية' : 'Triple Cheese Blend'}
        </p>
        <p className="font-display text-sm font-bold text-[#FFF8EF] truncate">
          {lang === 'ar' ? 'موتزاريلا · شيدر · رومي سايحة' : 'Mozzarella · Cheddar · Roumy'}
        </p>
        <p className="text-[11px] text-[#FFF8EF]/60 mt-0.5">
          {lang === 'ar' ? 'اسحب لأسفل وشوف المطّة' : 'Scroll to stretch the slice'}
        </p>
      </div>

      <div className="relative h-20 w-24 shrink-0 flex items-center justify-center overflow-visible">
        <svg viewBox="0 0 120 100" className="h-full w-full overflow-visible" fill="none">
          {/* Base Pizza Pie (7/8ths) */}
          <path
            d="M52 52 L84 22 A42 42 0 1 0 94 56 Z"
            fill="#E9A83B"
            stroke="#C47D1D"
            strokeWidth="4"
          />
          <path
            d="M52 52 L80 26 A36 36 0 1 0 88 55 Z"
            fill="#C83225"
          />
          <path
            d="M52 52 L78 29 A33 33 0 1 0 85 54 Z"
            fill="#FFF0B8"
          />
          {/* Toppings on main pie */}
          <circle cx="36" cy="40" r="4" fill="#C83225" />
          <circle cx="48" cy="70" r="4.5" fill="#C83225" />
          <circle cx="68" cy="68" r="3.5" fill="#3D7A47" />
          <circle cx="34" cy="58" r="2.8" stroke="#171717" strokeWidth="2.5" />

          {/* Melted SVG Cheese Pull Strands (between pie center and pulling slice) */}
          {!prefersReducedMotion && !isLowEndDevice && (
            <motion.g
              style={{
                scaleX: cheeseScale,
                scaleY: cheeseScale,
                opacity: cheeseOpacity,
                transformOrigin: '54px 50px',
              }}
            >
              <path
                d="M52 50 C62 46, 69 40, 79 34 C73 43, 66 50, 56 53 Z"
                fill="#FFF3C4"
              />
              <path
                d="M56 54 C67 51, 74 47, 83 45 C75 52, 66 56, 55 57 Z"
                fill="#FFE184"
              />
            </motion.g>
          )}

          {/* Separating Pizza Slice */}
          <motion.g
            style={
              prefersReducedMotion || isLowEndDevice
                ? { x: 10, y: -8 }
                : { x: sliceX, y: sliceY, rotate: sliceRotate, transformOrigin: '52px 52px' }
            }
          >
            {/* Crust edge */}
            <path d="M54 50 L84 22 A42 42 0 0 1 94 54 Z" fill="#D48824" />
            {/* Sauce & Cheese */}
            <path d="M54 50 L80 26 A36 36 0 0 1 88 52 Z" fill="#FFF0B8" />
            {/* Toppings on slice */}
            <circle cx="74" cy="41" r="3.6" fill="#C83225" />
            <circle cx="81" cy="46" r="2.3" fill="#3D7A47" />
            <circle cx="70" cy="47" r="2" stroke="#171717" strokeWidth="2" />
          </motion.g>
        </svg>
      </div>
    </div>
  );
}
