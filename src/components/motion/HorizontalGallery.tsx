import { motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { GalleryItem, Language } from '../../types/restaurant';
import { GsapStaggerGroup } from './GsapParallax';
import { ClipImageReveal, Reveal } from './MotionPrimitives';
import { useDeviceCapabilities } from './useDeviceCapabilities';

interface HorizontalGalleryProps {
  items: GalleryItem[];
  lang: Language;
  eyebrow: string;
  title: string;
  subtitle: string;
  onSelectIndex: (index: number) => void;
}

export function HorizontalGallery({
  items,
  lang,
  eyebrow,
  title,
  subtitle,
  onSelectIndex,
}: HorizontalGalleryProps) {
  const { prefersReducedMotion, shouldUseStickyScenes } = useDeviceCapabilities();
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktopViewport(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Responsive staggered grid on mobile (< 768px), reduced motion, or low-end devices
  if (prefersReducedMotion || !shouldUseStickyScenes || !isDesktopViewport) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Reveal
            as="h2"
            mode="words"
            className="mt-1.5 font-display text-3xl font-extrabold text-[#171717] sm:text-4xl"
          >
            {title}
          </Reveal>
        </div>

        <GsapStaggerGroup
          stagger={0.055}
          yOffset={18}
          className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#171717]/10 bg-white text-start transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225]"
            >
              <ClipImageReveal
                src={item.src}
                alt={item.title[lang]}
                isRtl={lang === 'ar'}
                origin="center"
                delay={Math.min(idx * 0.04, 0.28)}
                className="relative aspect-[4/3] w-full bg-[#FAF2E6] flex items-center justify-center p-2"
                imgClassName="h-full w-full object-contain transition-transform duration-300 group-hover:scale-108"
              />
              <div className="p-3 sm:p-4">
                <p className="text-[11px] font-semibold text-[#C83225]">{item.category[lang]}</p>
                <p className="mt-0.5 font-display text-sm font-bold text-[#171717] line-clamp-1">
                  {item.title[lang]}
                </p>
              </div>
            </button>
          ))}
        </GsapStaggerGroup>
      </div>
    );
  }

  return (
    <StickyHorizontalTrack
      items={items}
      lang={lang}
      eyebrow={eyebrow}
      title={title}
      subtitle={subtitle}
      onSelectIndex={onSelectIndex}
    />
  );
}

function StickyHorizontalTrack({
  items,
  lang,
  eyebrow,
  title,
  subtitle,
  onSelectIndex,
}: HorizontalGalleryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [maxTravel, setMaxTravel] = useState(1800);
  const isRtl = lang === 'ar';

  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      const travel = Math.max(0, tr.scrollWidth - vp.clientWidth);
      setMaxTravel(travel);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && viewportRef.current && trackRef.current) {
      ro.observe(viewportRef.current);
      ro.observe(trackRef.current);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [items.length, lang]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Invert horizontal travel cleanly in pixels between RTL and LTR
  const trackX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, isRtl ? maxTravel : -maxTravel]
  );

  // Subtle internal parallax counter-drift inside photo frames
  const innerImageX = useTransform(
    scrollYProgress,
    [0, 1],
    isRtl ? [-18, 18] : [18, -18]
  );

  return (
    <div ref={containerRef} className="relative h-[240vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden py-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mb-6">
          <div className="flex items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Reveal
                as="h2"
                mode="words"
                className="mt-1.5 font-display text-3xl font-extrabold text-[#171717] sm:text-4xl"
              >
                {title}
              </Reveal>
            </div>
          </div>

          {/* Horizontal Scroll Progress Indicator */}
          <div className="mt-5 h-0.5 w-full overflow-hidden rounded-full bg-[#171717]/10">
            <motion.div
              style={{
                scaleX: scrollYProgress,
                transformOrigin: isRtl ? 'right' : 'left',
              }}
              className="h-full w-full bg-[#C83225]"
            />
          </div>
        </div>

        <div ref={viewportRef} className="w-full overflow-hidden">
          <motion.div
            ref={trackRef}
            style={{ x: trackX }}
            className="flex w-max gap-6 px-4 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] will-change-transform"
          >
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                data-cursor="view"
                onClick={() => onSelectIndex(idx)}
                className="group relative flex w-[300px] lg:w-[340px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#171717]/10 bg-white text-start shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF2E6] flex items-center justify-center p-3">
                  <motion.img
                    src={item.src}
                    alt={item.title[lang]}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    style={{ x: innerImageX }}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-[#C83225]">{item.category[lang]}</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#171717] line-clamp-1">
                    {item.title[lang]}
                  </p>
                  <p className="mt-1 text-[11px] text-[#171717]/55 truncate">{item.sourceNote}</p>
                </div>
              </button>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
