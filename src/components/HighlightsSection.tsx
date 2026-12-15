import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, MenuCategoryId } from '../types/restaurant';
import { GsapParallaxFrame, GsapStaggerGroup } from './motion/GsapParallax';
import { ClipImageReveal, Reveal } from './motion/MotionPrimitives';

interface HighlightsSectionProps {
  lang: Language;
  onSelectCategory: (categoryId: MenuCategoryId) => void;
}

export function HighlightsSection({ lang, onSelectCategory }: HighlightsSectionProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  return (
    <section className="border-b border-[#171717]/10 bg-[#FFF8EF] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Reveal
            as="h2"
            mode="words"
            className="mt-1.5 font-display text-2xl font-extrabold text-[#171717] sm:text-3xl"
          >
            {t.highlights.title}
          </Reveal>
        </div>

        <GsapStaggerGroup stagger={0.12} className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: 1-Meter Pizza Verified Menu Deal */}
          <div className="lift flex flex-col sm:flex-row items-stretch overflow-hidden rounded-2xl border border-[#171717]/10 bg-white">
            <GsapParallaxFrame intensity={5} className="sm:w-64 shrink-0 bg-[#FFF8EF] border-b sm:border-b-0 sm:border-e border-[#171717]/8">
              <ClipImageReveal
                src="/images/paradise/meter-pizza.webp"
                alt={lang === 'ar' ? 'بيتزا متر باراديز' : 'Paradise 1-Meter Pizza'}
                isRtl={isRtl}
                origin="edge"
                className="h-full w-full flex items-center justify-center p-4"
                imgClassName="w-full max-h-48 object-contain drop-shadow-lg"
              />
            </GsapParallaxFrame>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-[#171717]">
                  {RESTAURANT_CONFIG.verifiedOffers[0].title[lang]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#171717]/75">
                  {RESTAURANT_CONFIG.verifiedOffers[0].description[lang]}
                </p>
                <p className="mt-3 tabular-nums text-sm font-bold text-[#171717]">
                  {lang === 'ar'
                    ? 'تبدأ من 710 ج.م (شاملة ٤ بيبسي + ٢ سلطة)'
                    : 'Starts at 710 EGP (Includes 4 Pepsi + 2 Salads)'}
                </p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onSelectCategory('four_seasons_meter')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#C83225] hover:text-[#171717] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] rounded"
                >
                  <span>{t.highlights.exploreItem}</span>
                  {isRtl ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Stuffed Crust & Paradise Cheese Blend */}
          <div className="lift flex flex-col sm:flex-row items-stretch overflow-hidden rounded-2xl border border-[#171717]/10 bg-white">
            <GsapParallaxFrame
              intensity={5}
              className="sm:w-48 shrink-0 bg-[#FFF8EF] border-b sm:border-b-0 sm:border-e border-[#171717]/8"
            >
              <ClipImageReveal
                src="/images/paradise/skillet-pizza-ranch.webp"
                alt={lang === 'ar' ? 'بيتزا ستافت كراست باراديز' : 'Paradise Stuffed Crust Pizza'}
                isRtl={isRtl}
                origin="center"
                delay={0.08}
                className="h-full w-full flex items-center justify-center p-5"
                imgClassName="h-44 w-44 object-contain"
              />
            </GsapParallaxFrame>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-[#171717]">
                  {RESTAURANT_CONFIG.verifiedOffers[1].title[lang]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#171717]/75">
                  {RESTAURANT_CONFIG.verifiedOffers[1].description[lang]}
                </p>
                <p className="mt-3 tabular-nums text-sm font-bold text-[#171717]">
                  {lang === 'ar' ? 'بيتزا باراديز تبدأ من 130 ج.م' : 'Paradise Pizzas start at 130 EGP'}
                </p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onSelectCategory('pizza')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#C83225] hover:text-[#171717] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] rounded"
                >
                  <span>{t.highlights.exploreItem}</span>
                  {isRtl ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </GsapStaggerGroup>
      </div>
    </section>
  );
}
