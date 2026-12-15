import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { useRef } from 'react';
import { Language } from '../../types/restaurant';
import { useDeviceCapabilities } from './useDeviceCapabilities';

interface VelocityMarqueeProps {
  lang: Language;
}

const DISH_ITEMS = {
  ar: [
    'بيتزا متر باراديز',
    'ميكس جريل على الفحم',
    'ستافت كراست بخلطة الـ ٣ جبن',
    'بيتزا فور سيزون',
    'طاجن عكاوي بالفرن',
    'فاهيتا باراديز',
    'طاجن ملوخية بالموزة',
  ],
  en: [
    '1-Meter Paradise Pizza',
    'Charcoal Mixed Grill',
    'Triple Cheese Stuffed Crust',
    'Four Season Pizza',
    'Oxtail Clay Tagine',
    'Paradise Fajita Platter',
    'Molokhia & Lamb Shank Tagine',
  ],
};

export function VelocityMarquee({ lang }: VelocityMarqueeProps) {
  const { prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();
  const isRtl = lang === 'ar';
  const items = DISH_ITEMS[lang];

  if (prefersReducedMotion || isLowEndDevice) {
    return (
      <div
        aria-label={lang === 'ar' ? 'أبرز أطباق باراديز' : 'Featured Paradise Dishes'}
        className="border-y border-[#171717]/10 bg-[#171717] py-4 overflow-hidden"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 text-sm font-display font-bold text-[#FFF8EF]/85">
          {items.slice(0, 5).map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-3">
              <span>{item}</span>
              {idx < 4 && <span className="h-1.5 w-1.5 rounded-full bg-[#E9A83B]" />}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return <AnimatedVelocityTrack items={items} isRtl={isRtl} />;
}

function AnimatedVelocityTrack({ items, isRtl }: { items: string[]; isRtl: boolean }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4], { clamp: false });

  const directionRef = useRef<number>(isRtl ? 1 : -1);

  useAnimationFrame((_, delta) => {
    const vFactor = velocityFactor.get();
    if (vFactor < -0.15) {
      directionRef.current = isRtl ? -1 : 1;
    } else if (vFactor > 0.15) {
      directionRef.current = isRtl ? 1 : -1;
    }

    const baseSpeed = 18; // px per second percentage equivalent
    let moveBy = directionRef.current * baseSpeed * (delta / 1000);
    moveBy += directionRef.current * moveBy * Math.min(Math.abs(vFactor), 3);

    let next = baseX.get() + moveBy;
    // Wrap seamlessly between -50% and 0%
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;

    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  const renderRow = () => (
    <div className="flex shrink-0 items-center gap-8 pe-8">
      {items.map((dish, i) => (
        <span key={`${dish}-${i}`} className="inline-flex items-center gap-8 whitespace-nowrap">
          <span className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#FFF8EF]/90">
            {dish}
          </span>
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#C83225] ring-2 ring-[#E9A83B]" />
        </span>
      ))}
    </div>
  );

  return (
    <div
      dir="ltr"
      aria-label="Paradise Specialties Marquee"
      className="relative overflow-hidden border-y border-white/10 bg-[#171717] py-5 sm:py-6 select-none"
    >
      <motion.div style={{ x: xPercent }} className="flex w-max will-change-transform">
        {renderRow()}
        {renderRow()}
      </motion.div>
    </div>
  );
}
