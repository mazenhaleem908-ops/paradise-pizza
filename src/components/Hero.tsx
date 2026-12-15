import { HeroParallaxIngredients } from './motion/HeroParallaxIngredients';
import gsap from 'gsap';
import { ArrowDownLeft, ArrowDownRight, Clock, MapPin, Phone } from 'lucide-react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { MouseEvent, useEffect, useRef } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';
import { Reveal, ShineButton, useMagnetic } from './motion/MotionPrimitives';
import { DarkGrainOverlay, HeroWarmGlow } from './motion/ScrollAtmosphere';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

interface HeroProps {
  lang: Language;
  onOrderClick: () => void;
  onExploreClick: () => void;
}

export function Hero({ lang, onOrderClick, onExploreClick }: HeroProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion, canHoverDesktop, isLowEndDevice } = useDeviceCapabilities();
  const isRtl = lang === 'ar';
  const heroRef = useRef<HTMLElement | null>(null);
  const secondaryMagnetic = useMagnetic(0.16);

  // Subtle desktop-only mouse movement parallax on Hero showcase
  const parallaxActive = canHoverDesktop && !prefersReducedMotion && !isLowEndDevice;
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const cardParallaxX = useSpring(rawMouseX, { stiffness: 90, damping: 24 });
  const cardParallaxY = useSpring(rawMouseY, { stiffness: 90, damping: 24 });

  const handleHeroMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!parallaxActive || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawMouseX.set(nx * -14);
    rawMouseY.set(ny * -10);
  };

  const handleHeroMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  // Coordinated GSAP timeline for logo badge & verified hero fact strip
  useEffect(() => {
    if (prefersReducedMotion || !heroRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.hero-logo-badge',
        { opacity: 0, scale: 0.72, rotate: -8 },
        { opacity: 1, scale: 1, rotate: 0, duration: 0.55, clearProps: 'transform' }
      ).fromTo(
        '.hero-fact-item',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.09, clearProps: 'transform' },
        '-=0.25'
      );
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={heroRef}
      id="home"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative overflow-hidden hero-brand text-[#171717]"
    >
      {/* Subtle dark surface grain + desktop warm mouse glow */}
      <DarkGrainOverlay />
      <HeroWarmGlow />

      {/* 3-Layer Custom Brand SVG Ingredients Parallax (Zero Emojis) */}
      <HeroParallaxIngredients heroRef={heroRef} />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="hero-logo-badge flex items-center gap-3 mb-5">
              <img
                src={RESTAURANT_CONFIG.brand.badgePath}
                alt={lang === 'ar' ? 'شعار باراديز بيتزا ومطعم' : 'Paradise Pizza & Restaurant Badge'}
                className="h-14 w-14 rounded-full object-cover border border-[#E9A83B]/50 shrink-0"
              />
              <div>
                <p className="text-xs font-semibold text-[#A3241A] tracking-wide">
                  {t.hero.kicker}
                </p>
                <p className="font-display text-sm font-bold text-[#171717]/80">
                  {lang === 'ar' ? RESTAURANT_CONFIG.brand.nameAr : RESTAURANT_CONFIG.brand.nameEn}
                </p>
              </div>
            </div>

            <Reveal
              as="h1"
              mode="words"
              immediate
              delay={0.08}
              className="font-display text-3xl font-extrabold leading-[1.35] text-[#171717] sm:text-5xl lg:text-[3.25rem]"
            >
              {t.hero.title}
            </Reveal>
            <span aria-hidden="true" className="hero-accent" />

            <Reveal
              as="p"
              mode="slide"
              immediate
              delay={0.26}
              className="mt-4 max-w-xl text-base leading-relaxed text-[#171717]/80 sm:text-lg"
            >
              {t.hero.subtitle}
            </Reveal>

            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.46, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <ShineButton
                  onClick={onOrderClick}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C83225] px-7 py-3 text-base font-bold text-white shadow-sm hover:bg-[#b02b1f] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  {isRtl ? (
                    <ArrowDownLeft className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                </ShineButton>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.46, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.button
                  type="button"
                  onClick={onExploreClick}
                  style={secondaryMagnetic.style}
                  {...secondaryMagnetic.handlers}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#E9A83B]/45 bg-transparent px-6 py-3 text-base font-semibold text-[#171717] hover:border-[#E9A83B] hover:bg-white/50 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  {t.hero.ctaSecondary}
                </motion.button>
              </motion.div>
            </div>
          </div>

          {/* Paradise logo */}
          <motion.div
            style={parallaxActive ? { x: cardParallaxX, y: cardParallaxY } : undefined}
            className="lg:col-span-6 flex justify-center will-change-transform"
          >
            <div data-hero-frame className="w-full max-w-[520px]">
              <div className="relative flex aspect-square items-center justify-center">
                <span aria-hidden="true" className="hero-orbit" />
                <span aria-hidden="true" className="hero-orbit hero-orbit-2" />
                <img src="/images/paradise/paradise-logo.png" alt="Paradise restaurants" className="hero-float relative h-full w-full object-contain drop-shadow-2xl" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Verified Fact Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="hero-fact-item lift flex items-start gap-3 rounded-2xl border border-[#171717]/10 bg-white p-4">
            <MapPin className="h-5 w-5 text-[#A3241A] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#171717]/80">{t.hero.factAddressLabel}</p>
              <p className="text-sm font-semibold text-[#171717] mt-0.5">
                {t.hero.factAddressValue}
              </p>
            </div>
          </div>

          <div className="hero-fact-item lift flex items-start gap-3 rounded-2xl border border-[#171717]/10 bg-white p-4">
            <Clock className="h-5 w-5 text-[#A3241A] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#171717]/80">{t.hero.factHoursLabel}</p>
              <p className="text-sm font-semibold text-[#171717] mt-0.5">
                {t.hero.factHoursValue}
              </p>
            </div>
          </div>

          <div className="hero-fact-item lift flex items-start gap-3 rounded-2xl border border-[#171717]/10 bg-white p-4">
            <Phone className="h-5 w-5 text-[#A3241A] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-[#171717]/80">{t.hero.factDeliveryLabel}</p>
              <p dir="ltr" className="tabular-nums text-sm font-semibold text-[#171717] mt-0.5 text-start">
                {t.hero.factDeliveryValue}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
