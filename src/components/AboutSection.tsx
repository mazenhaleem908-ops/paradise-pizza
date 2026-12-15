import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';
import { GsapParallaxFrame } from './motion/GsapParallax';
import { ClipImageReveal, Reveal } from './motion/MotionPrimitives';

interface AboutSectionProps {
  lang: Language;
}

export function AboutSection({ lang }: AboutSectionProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  return (
    <section id="about" className="border-y border-[#171717]/10 bg-[#FFF8EF] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Photos with Clip-Path Reveals & GSAP Scrub Parallax */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <GsapParallaxFrame
              intensity={6}
              className="rounded-2xl border border-[#171717]/10 bg-[#171717] aspect-[4/3] col-span-2"
            >
              <ClipImageReveal
                src="/images/paradise/appetizers-platter.webp"
                alt={lang === 'ar' ? 'طبق مقبلات باراديز والشرقي' : 'Paradise Appetizers Platter'}
                isRtl={isRtl}
                origin="center"
                className="h-full w-full"
                imgClassName="h-full w-full object-cover"
              />
            </GsapParallaxFrame>

            <GsapParallaxFrame
              intensity={5}
              className="rounded-2xl border border-[#171717]/10 bg-[#171717] aspect-[4/3]"
            >
              <ClipImageReveal
                src="/images/paradise/baked-pasta-tagine.webp"
                alt={lang === 'ar' ? 'طاجن مكرونة فرن باراديز' : 'Paradise Baked Pasta Tagine'}
                isRtl={isRtl}
                origin="edge"
                delay={0.08}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover"
              />
            </GsapParallaxFrame>

            <ClipImageReveal
              src="/images/paradise/fillet-steak.webp"
              alt={lang === 'ar' ? 'فيليه ستيك باراديز' : 'Paradise Fillet Steak'}
              isRtl={isRtl}
              origin="center"
              delay={0.14}
              className="rounded-2xl border border-[#171717]/10 bg-[#FFF8EF] aspect-[4/3] flex items-center justify-center p-4"
              imgClassName="h-full w-full object-contain"
            />
          </div>

          {/* Authentic Brand Story */}
          <div className="lg:col-span-6">
            <Reveal
              as="h2"
              mode="words"
              className="mt-1.5 font-display text-3xl font-extrabold leading-tight text-[#171717] sm:text-4xl"
            >
              {t.about.title}
            </Reveal>
            <p className="mt-4 text-base leading-relaxed text-[#171717]/80">{t.about.p1}</p>
            <p className="mt-3 text-base leading-relaxed text-[#171717]/80">{t.about.p2}</p>

            <div className="mt-8 space-y-4 border-t border-[#171717]/10 pt-6">
              {t.about.highlights.map((hl, index) => (
                <Reveal key={index} mode="slide" delay={index * 0.06}>
                  <div className="flex items-start gap-3.5">
                    <span className="tabular-nums font-display text-sm font-extrabold text-[#C83225] pt-0.5">
                      0{index + 1}.
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#171717]">{hl.title}</h3>
                      <p className="mt-0.5 text-sm leading-relaxed text-[#171717]/75">{hl.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
