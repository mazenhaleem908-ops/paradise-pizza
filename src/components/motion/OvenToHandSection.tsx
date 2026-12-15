import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { Language } from '../../types/restaurant';
import { Reveal } from './MotionPrimitives';
import { useDeviceCapabilities } from './useDeviceCapabilities';

interface OvenToHandSectionProps {
  lang: Language;
  onExplorePizza?: () => void;
}

interface StageCopy {
  num: string;
  arTitle: string;
  enTitle: string;
  arDesc: string;
  enDesc: string;
}

const STAGES: StageCopy[] = [
  {
    num: '01',
    arTitle: 'العجينة بتتفرد بإيد المعلم',
    enTitle: 'Fresh Dough Hand-Stretched',
    arDesc: 'عجينة باراديز اليومية بتتفرد بحواف سميكة جاهزة لحشو الستافت كراست.',
    enDesc: 'Daily prepared dough stretched by hand with raised edges ready for stuffed crust.',
  },
  {
    num: '02',
    arTitle: 'صوص باراديز وخلطة الـ ٣ جبن',
    enTitle: 'Paradise Sauce & Triple Cheese',
    arDesc: 'صلصة طماطم طازجة مع رومي وشيدر وموتزاريلا تغطي كل سنتي.',
    enDesc: 'Rich tomato base layered with Roumy, Cheddar, and Mozzarella cheese blend.',
  },
  {
    num: '03',
    arTitle: 'نار الفرن بتولّع والحواف بتحمرّ',
    enTitle: 'High-Heat Stone Bake',
    arDesc: 'سوا متوازن جوه الفرن الحار يخلي الجبنة تسيح والحواف تقرمش بلون دهبي.',
    enDesc: 'Crisp golden crust browning while the triple-cheese topping bubbles.',
  },
  {
    num: '04',
    arTitle: 'في علبة باراديز سخنة لإيدك',
    enTitle: 'Boxed Piping Hot For You',
    arDesc: 'بتتقطع وتدخل علبة باراديز المقفولة عشان توصلك سخنة كما لو لسه طالعة.',
    enDesc: 'Sealed straight into a branded Paradise box to lock in heat until it reaches you.',
  },
];

export function OvenToHandSection({ lang, onExplorePizza }: OvenToHandSectionProps) {
  const { prefersReducedMotion, shouldUseStickyScenes } = useDeviceCapabilities();
  const isRtl = lang === 'ar';

  // Fallback to crisp 4 static cards on reduced motion or low-end devices
  if (prefersReducedMotion || !shouldUseStickyScenes) {
    return <StaticOvenCards lang={lang} onExplorePizza={onExplorePizza} />;
  }

  return <StickyOvenExperience lang={lang} isRtl={isRtl} onExplorePizza={onExplorePizza} />;
}

function StickyOvenExperience({
  lang,
  isRtl,
  onExplorePizza,
}: {
  lang: Language;
  isRtl: boolean;
  onExplorePizza?: () => void;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = latest < 0.25 ? 0 : latest < 0.5 ? 1 : latest < 0.75 ? 2 : 3;
    setActiveStage((prev) => (prev === idx ? prev : idx));
  });

  // Stage 1: Dough stretching scale
  const doughScale = useTransform(scrollYProgress, [0, 0.22], [0.58, 1]);
  const doughOpacity = useTransform(scrollYProgress, [0, 0.08], [0.5, 1]);

  // Stage 2: Sauce spiral & cheese toppings
  const sauceScale = useTransform(scrollYProgress, [0.2, 0.36], [0.2, 1]);
  const sauceOpacity = useTransform(scrollYProgress, [0.18, 0.3], [0, 1]);
  const cheeseOpacity = useTransform(scrollYProgress, [0.28, 0.42], [0, 1]);
  const toppingsScale = useTransform(scrollYProgress, [0.3, 0.46], [0.4, 1]);

  // Stage 3: Flames & golden crust browning
  const flamesOpacity = useTransform(scrollYProgress, [0.46, 0.54, 0.72, 0.78], [0, 1, 1, 0]);
  const flamesY = useTransform(scrollYProgress, [0.48, 0.65], [14, -6]);
  const goldenCrustOpacity = useTransform(scrollYProgress, [0.5, 0.7], [0, 1]);

  // Stage 4: Box slides in + pizza settles inside + lid folds closed
  const pizzaBoxOffsetY = useTransform(scrollYProgress, [0.72, 0.85], [0, 14]);
  const pizzaBoxScale = useTransform(scrollYProgress, [0.72, 0.86], [1, 0.72]);
  const boxOpacity = useTransform(scrollYProgress, [0.72, 0.8], [0, 1]);
  const lidScaleY = useTransform(scrollYProgress, [0.82, 0.96], [0.05, 1]);
  const lidOpacity = useTransform(scrollYProgress, [0.82, 0.9], [0, 1]);

  // Vertical progress bar scale
  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const current = STAGES[activeStage];

  return (
    <section
      ref={containerRef}
      aria-label={lang === 'ar' ? 'من الفرن لإيدك' : 'From Oven to Hand'}
      className="relative h-[290vh] bg-[#171717] text-[#FFF8EF] border-y border-white/10"
    >
      <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy + Side Progress Rail */}
            <div className="lg:col-span-5 flex items-start gap-5">
              {/* Side Scroll Progress Rail */}
              <div className="hidden sm:flex flex-col items-center gap-3 pt-2 shrink-0">
                <span className="tabular-nums font-display text-xs font-extrabold text-[#E9A83B]">
                  {current.num}
                </span>
                <div className="relative h-36 w-1 overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    style={{ scaleY: progressScaleY, transformOrigin: 'top' }}
                    className="absolute inset-0 bg-[#C83225]"
                  />
                </div>
                <span className="tabular-nums font-display text-xs font-semibold text-white/45">
                  04
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#E9A83B]">
                  {lang === 'ar' ? 'من الفرن لإيدك — ٤ مراحل' : 'From Oven to Hand — 4 Stages'}
                </p>

                {/* Masked Colloquial Arabic Stage Headline */}
                <div className="mt-1.5 min-h-[3.5rem] sm:min-h-[5.25rem] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.h2
                      key={current.num}
                      initial={{ y: '105%', opacity: 0.01 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={{ y: '-100%', opacity: 0 }}
                      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display text-xl sm:text-4xl font-extrabold leading-tight text-[#FFF8EF]"
                    >
                      {lang === 'ar' ? current.arTitle : current.enTitle}
                    </motion.h2>
                  </AnimatePresence>
                </div>

                <div className="mt-1.5 min-h-[2.75rem] sm:min-h-[3.25rem] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`desc-${current.num}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="text-xs sm:text-base leading-relaxed text-[#FFF8EF]/75"
                    >
                      {lang === 'ar' ? current.arDesc : current.enDesc}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Compact 4-Step Indicator Tabs (non-blocking info) */}
                <div className="mt-4 sm:mt-6 grid grid-cols-4 gap-2">
                  {STAGES.map((st, idx) => {
                    const isActive = idx === activeStage;
                    return (
                      <div
                        key={st.num}
                        className={`rounded-lg border px-2 py-1.5 sm:px-2.5 sm:py-2 text-center transition-colors ${
                          isActive
                            ? 'border-[#E9A83B] bg-[#E9A83B]/15 text-[#E9A83B]'
                            : 'border-white/10 bg-white/[0.03] text-white/50'
                        }`}
                      >
                        <span className="tabular-nums font-display text-xs font-extrabold">
                          {st.num}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {onExplorePizza && (
                  <button
                    type="button"
                    onClick={onExplorePizza}
                    className="mt-4 sm:mt-6 inline-flex min-h-[42px] sm:min-h-[44px] items-center justify-center rounded-xl bg-[#C83225] px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#b02b1f] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                  >
                    {lang === 'ar' ? 'تصفح بيتزا باراديز' : 'Browse Paradise Pizzas'}
                  </button>
                )}
              </div>
            </div>

            {/* Interactive SVG Culinary Stage Canvas (Pure Inline SVG, Compositor-Only) */}
            <div className="lg:col-span-7 flex items-center justify-center">
              <div className="relative w-full max-w-[235px] sm:max-w-[340px] lg:max-w-[460px] aspect-square rounded-3xl border border-white/10 bg-[#201E1C] p-4 sm:p-8 lg:p-10 shadow-2xl flex items-center justify-center overflow-hidden">
                {/* Warm Stone Hearth Halo */}
                <motion.div
                  aria-hidden="true"
                  style={{ opacity: flamesOpacity }}
                  className="pointer-events-none absolute inset-0 bg-radial from-[#C83225]/35 via-[#E9A83B]/15 to-transparent"
                />

                <svg
                  viewBox="0 0 360 360"
                  className="relative z-10 h-full w-full overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Stage 4 Open Paradise Box Bottom Tray */}
                  <motion.g style={{ opacity: boxOpacity }}>
                    <rect
                      x="38"
                      y="64"
                      width="284"
                      height="252"
                      rx="14"
                      fill="#FFF8EF"
                      stroke="#E9A83B"
                      strokeWidth="3"
                    />
                    <rect
                      x="52"
                      y="78"
                      width="256"
                      height="224"
                      rx="8"
                      fill="#F3E6D4"
                    />
                  </motion.g>

                  {/* Pizza Assembly (Stages 1 -> 4) */}
                  <motion.g
                    style={{
                      y: pizzaBoxOffsetY,
                      scale: pizzaBoxScale,
                      transformOrigin: '180px 180px',
                    }}
                  >
                    {/* Stage 1: Raw Hand-Stretched Dough */}
                    <motion.g
                      style={{
                        scale: doughScale,
                        opacity: doughOpacity,
                        transformOrigin: '180px 180px',
                      }}
                    >
                      <circle cx="180" cy="180" r="126" fill="#F2DEC0" />
                      <circle
                        cx="180"
                        cy="180"
                        r="116"
                        stroke="#E3C79D"
                        strokeWidth="12"
                      />
                    </motion.g>

                    {/* Stage 3: Golden Browned Crust Rim emerges */}
                    <motion.circle
                      cx="180"
                      cy="180"
                      r="118"
                      stroke="#C97922"
                      strokeWidth="18"
                      style={{ opacity: goldenCrustOpacity }}
                    />

                    {/* Stage 2a: Paradise Tomato Sauce Base */}
                    <motion.circle
                      cx="180"
                      cy="180"
                      r="104"
                      fill="#C83225"
                      style={{
                        scale: sauceScale,
                        opacity: sauceOpacity,
                        transformOrigin: '180px 180px',
                      }}
                    />

                    {/* Stage 2b: Triple Cheese Blend */}
                    <motion.g style={{ opacity: cheeseOpacity }}>
                      <circle cx="180" cy="180" r="97" fill="#FFF0BA" />
                      <circle cx="145" cy="148" r="24" fill="#FFE07D" fillOpacity="0.55" />
                      <circle cx="212" cy="166" r="28" fill="#FFE07D" fillOpacity="0.5" />
                      <circle cx="172" cy="218" r="26" fill="#FFE07D" fillOpacity="0.55" />
                    </motion.g>

                    {/* Stage 2c: Classic Paradise Toppings (Sausage/Pepperoni, Olives, Peppers, Basil) */}
                    <motion.g
                      style={{
                        opacity: cheeseOpacity,
                        scale: toppingsScale,
                        transformOrigin: '180px 180px',
                      }}
                    >
                      <circle cx="144" cy="142" r="12" fill="#B52B20" />
                      <circle cx="212" cy="138" r="12" fill="#B52B20" />
                      <circle cx="180" cy="180" r="13" fill="#B52B20" />
                      <circle cx="136" cy="208" r="11" fill="#B52B20" />
                      <circle cx="222" cy="212" r="12" fill="#B52B20" />

                      {/* Black Olives */}
                      <circle cx="175" cy="128" r="7" stroke="#171717" strokeWidth="5" />
                      <circle cx="228" cy="176" r="7" stroke="#171717" strokeWidth="5" />
                      <circle cx="164" cy="232" r="7" stroke="#171717" strokeWidth="5" />
                      <circle cx="128" cy="172" r="6" stroke="#171717" strokeWidth="4.5" />

                      {/* Fresh Basil Leaves */}
                      <path d="M188 152c8-12 20-12 24-4-8 10-18 12-24 4Z" fill="#3D7A47" />
                      <path d="M148 186c-10-8-14-18-6-24 10 4 14 14 6 24Z" fill="#3D7A47" />
                      <path d="M188 214c10-6 20-4 22 4-8 8-18 8-22-4Z" fill="#3D7A47" />
                    </motion.g>
                  </motion.g>

                  {/* Stage 3: Oven Flames Igniting Along Bottom Rim */}
                  <motion.g style={{ opacity: flamesOpacity, y: flamesY }}>
                    <path
                      d="M72 325 C78 292, 98 286, 108 310 C116 280, 140 282, 146 312 C156 276, 182 276, 192 312 C204 282, 224 282, 232 312 C244 286, 266 292, 272 325 Z"
                      fill="#C83225"
                      fillOpacity="0.88"
                    />
                    <path
                      d="M92 325 C98 302, 112 300, 118 318 C128 295, 148 296, 154 318 C166 294, 184 294, 194 318 C204 298, 220 298, 228 318 C236 302, 250 304, 254 325 Z"
                      fill="#E9A83B"
                      fillOpacity="0.92"
                    />
                  </motion.g>

                  {/* Stage 4: Paradise Box Lid Closing Down */}
                  <motion.g
                    style={{
                      opacity: lidOpacity,
                      scaleY: lidScaleY,
                      transformOrigin: '180px 64px',
                    }}
                  >
                    <rect
                      x="38"
                      y="64"
                      width="284"
                      height="252"
                      rx="14"
                      fill="#171717"
                      stroke="#E9A83B"
                      strokeWidth="3.5"
                    />
                    <rect
                      x="58"
                      y="84"
                      width="244"
                      height="212"
                      rx="8"
                      stroke="#C83225"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                    />
                    <text
                      x="180"
                      y="175"
                      textAnchor="middle"
                      fill="#FFF8EF"
                      fontSize="28"
                      fontWeight="800"
                    >
                      {isRtl ? 'باراديز' : 'PARADISE'}
                    </text>
                    <text
                      x="180"
                      y="206"
                      textAnchor="middle"
                      fill="#E9A83B"
                      fontSize="13"
                      fontWeight="700"
                    >
                      {isRtl ? 'باراديز بيحب اللمة' : 'THE ORIGINAL TASTE'}
                    </text>
                  </motion.g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Mandatory Reduced-Motion & Low-End Fallback: 4 Static Cards Side-by-Side
 */
function StaticOvenCards({
  lang,
  onExplorePizza,
}: {
  lang: Language;
  onExplorePizza?: () => void;
}) {
  return (
    <section
      aria-label={lang === 'ar' ? 'من الفرن لإيدك' : 'From Oven to Hand'}
      className="bg-[#171717] py-14 text-[#FFF8EF] border-y border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#E9A83B]">
              {lang === 'ar' ? 'جودة التحضير في باراديز' : 'Paradise Craftsmanship'}
            </p>
            <Reveal as="h2" className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
              {lang === 'ar' ? 'من الفرن لإيدك' : 'From Oven to Hand'}
            </Reveal>
          </div>
          {onExplorePizza && (
            <button
              type="button"
              onClick={onExplorePizza}
              className="self-start inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#C83225] px-5 py-2 text-xs font-bold text-white"
            >
              {lang === 'ar' ? 'تصفح البيتزا' : 'Browse Pizzas'}
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage) => (
            <div
              key={stage.num}
              className="rounded-2xl border border-white/10 bg-[#22201E] p-5 flex flex-col justify-between"
            >
              <div>
                <span className="tabular-nums font-display text-xs font-extrabold text-[#E9A83B]">
                  {stage.num}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-[#FFF8EF]">
                  {lang === 'ar' ? stage.arTitle : stage.enTitle}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#FFF8EF]/70">
                  {lang === 'ar' ? stage.arDesc : stage.enDesc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
