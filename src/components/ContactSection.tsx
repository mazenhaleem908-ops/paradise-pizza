import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';
import { GsapStaggerGroup } from './motion/GsapParallax';
import { Reveal } from './motion/MotionPrimitives';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

const SOCIAL_ICONS = {
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.2-2.5-.2-2.6 0-4.3 1.6-4.3 4.4v2.5H7.3v3.3h2.8V22h3.4z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
      <path d="M16.6 3c.3 2.3 1.6 3.7 3.9 3.9v3.1c-1.4.1-2.7-.3-3.9-1.1v5.9c0 3.7-2.8 6.2-6 6.2a5.9 5.9 0 0 1-6-5.9c0-3.8 3.2-6.5 7-5.9v3.2c-1.9-.5-3.8.6-3.8 2.7 0 1.6 1.2 2.7 2.7 2.7 1.7 0 2.8-1.2 2.8-3.1V3h3.3z" />
    </svg>
  ),
  linktree: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
      <path d="M12 2.5l3.2 3.4-1.4.3 3 3.2-1.8.1 3.4 3.7h-5.9V19h-1.1v-2.8H5.5l3.4-3.7-1.8-.1 3-3.2-1.4-.3L12 2.5zM10.9 19h2.2v2.5h-2.2V19z" />
    </svg>
  ),
};

interface ContactSectionProps {
  lang: Language;
}

export function ContactSection({ lang }: ContactSectionProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [selectedBranchId, setSelectedBranchId] = useState<'zagazig' | 'abu_hammad'>('zagazig');

  const branch =
    RESTAURANT_CONFIG.branches.find((b) => b.id === selectedBranchId) ??
    RESTAURANT_CONFIG.branches[0];

  return (
    <section id="contact" className="border-t border-[#171717]/10 bg-[#FFF8EF] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Reveal
              as="h2"
              mode="words"
              className="mt-1.5 font-display text-3xl font-extrabold text-[#171717] sm:text-4xl"
            >
              {t.contact.title}
            </Reveal>
          </div>

          {/* Strictly Separated Branch Selector */}
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'اختيار الفرع' : 'Branch selector'}
            className="inline-flex rounded-xl bg-[#FFF8EF] p-1 border border-[#171717]/10 self-start"
          >
            {RESTAURANT_CONFIG.branches.map((b) => {
              const isSelected = b.id === selectedBranchId;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedBranchId(b.id)}
                  className={`relative min-h-[42px] rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] ${
                    isSelected
                      ? 'text-white'
                      : 'text-[#171717]/80 hover:text-[#171717]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'contact-branch-pill'}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#C83225]"
                    />
                  )}
                  <span className="relative z-10">{b.name[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <GsapStaggerGroup stagger={0.12} className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Branch Details Card */}
          <div className="lg:col-span-7 rounded-2xl border border-[#171717]/10 bg-[#FFF8EF] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#C83225]">{branch.badge[lang]}</p>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-[#171717]">
                {branch.name[lang]}
              </h3>

              <div className="mt-6 space-y-5">
                {/* Address */}
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#C83225] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#171717]/60">
                      {t.contact.addressLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#171717] sm:text-base">
                      {branch.address[lang]}
                    </p>
                    {branch.addressNote && (
                      <p className="mt-1 text-xs text-[#171717]/65">{branch.addressNote[lang]}</p>
                    )}
                  </div>
                </div>

                {/* Opening Hours */}
                {branch.hours && (
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-[#C83225] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-[#171717]/60">
                        {t.contact.hoursLabel}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#171717]">
                        {branch.hours[lang]}
                      </p>
                    </div>
                  </div>
                )}

                {/* Phones */}
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#C83225] shrink-0 mt-0.5" />
                  <div className="w-full">
                    {branch.landlines.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-[#171717]/60">
                          {t.contact.landlineLabel}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {branch.landlines.map((tel) => (
                            <a
                              key={tel}
                              href={`tel:${tel}`}
                              dir="ltr"
                              className="tabular-nums inline-flex min-h-[40px] items-center rounded-lg border border-[#171717]/15 bg-white px-3.5 py-1.5 text-sm font-bold text-[#171717] hover:border-[#C83225] hover:text-[#C83225] transition-colors"
                            >
                              {tel}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-semibold text-[#171717]/60">
                        {t.contact.mobileLabel}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {branch.mobiles.map((mob) => (
                          <a
                            key={mob}
                            href={`tel:${mob}`}
                            dir="ltr"
                            className="tabular-nums inline-flex min-h-[40px] items-center rounded-lg border border-[#171717]/15 bg-white px-3.5 py-1.5 text-sm font-bold text-[#171717] hover:border-[#C83225] hover:text-[#C83225] transition-colors"
                          >
                            {mob}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-[#171717]/10 pt-5">
              <a
                href={branch.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#171717]/90 transition-colors"
              >
                <ExternalLink className="h-4 w-4 text-[#E9A83B]" />
                <span>{t.contact.directionsCta}</span>
              </a>

              {branch.whatsappNumber && (
                <a
                  href={`https://wa.me/${branch.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C83225] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#b02b1f] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.contact.whatsappCta}</span>
                </a>
              )}
            </div>
          </div>

          {/* Verified Map / Official Social Channels Column */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {branch.coordinates ? (
              <div className="overflow-hidden rounded-2xl border border-[#171717]/10 bg-[#FFF8EF]">
                <iframe
                  title={branch.name[lang]}
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${branch.coordinates.lng - 0.004}%2C${branch.coordinates.lat - 0.003}%2C${branch.coordinates.lng + 0.004}%2C${branch.coordinates.lat + 0.003}&layer=mapnik&marker=${branch.coordinates.lat}%2C${branch.coordinates.lng}`}
                  className="h-64 w-full border-0"
                  loading="lazy"
                />
                <div className="flex items-center justify-between px-4 py-2.5 text-xs text-[#171717]/65 bg-white border-t border-[#171717]/10">
                  <span>{branch.coordinates.verifiedSource}</span>
                  <span dir="ltr" className="tabular-nums font-medium">
                    {branch.coordinates.lat}, {branch.coordinates.lng}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#171717]/10 bg-[#FFF8EF] p-6">
                <p className="font-display text-base font-bold text-[#171717]">
                  {branch.name[lang]}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#171717]/75">
                  {lang === 'ar'
                    ? 'العنوان الموثق: مول سيتي زون — خلف مركز الشرطة، أبو حماد. لم تتوفر إحداثيات خريطة مؤكدة لهذا الفرع، ويمكنك فتح البحث المباشر في خرائط جوجل.'
                    : 'Verified address: City Zone Mall, behind the Police Station, Abu Hammad. Exact map pin coordinates are pending owner confirmation; use the Google Maps search button.'}
                </p>
              </div>
            )}

            {/* Official Social Links */}
            <div className="rounded-2xl border border-[#171717]/10 bg-[#FFF8EF] p-6">
              <p className="font-display text-base font-bold text-[#171717]">
                {t.contact.socialTitle}
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2.5">
                <a
                  href={RESTAURANT_CONFIG.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#171717]/10 bg-white text-[#171717] transition-colors hover:border-[#C83225] hover:bg-[#C83225] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  {SOCIAL_ICONS.facebook}
                </a>
                <a
                  href={RESTAURANT_CONFIG.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#171717]/10 bg-white text-[#171717] transition-colors hover:border-[#C83225] hover:bg-[#C83225] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  {SOCIAL_ICONS.instagram}
                </a>
                <a
                  href={RESTAURANT_CONFIG.socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#171717]/10 bg-white text-[#171717] transition-colors hover:border-[#C83225] hover:bg-[#C83225] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  {SOCIAL_ICONS.tiktok}
                </a>
                <a
                  href={RESTAURANT_CONFIG.socialLinks.linktree}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Linktree"
                  title="Linktree"
                  className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#171717]/10 bg-white text-[#171717] transition-colors hover:border-[#C83225] hover:bg-[#C83225] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  {SOCIAL_ICONS.linktree}
                </a>
              </div>
            </div>
          </div>
        </GsapStaggerGroup>
      </div>
    </section>
  );
}
