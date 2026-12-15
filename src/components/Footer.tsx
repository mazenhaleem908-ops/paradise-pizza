import { ArrowUp } from 'lucide-react';
import { useRef } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';
import { AppRoute } from './Navbar';
import { NAV_ICONS } from './navIcons';

interface FooterProps {
  lang: Language;
  onNavigate?: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ lang, onNavigate }: FooterProps) {
  const t = TRANSLATIONS[lang];

  // Hidden entry: tap the footer logo 7 times within 4 seconds
  const tapsRef = useRef<number[]>([]);
  const handleLogoTap = () => {
    const now = Date.now();
    tapsRef.current = [...tapsRef.current.filter((x) => now - x < 4000), now];
    if (tapsRef.current.length >= 7) {
      tapsRef.current = [];
      onNavigate?.('/admin');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#A3241A] text-[#FFF8EF] border-t-4 border-[#E9A83B]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={RESTAURANT_CONFIG.brand.logoPath}
                alt={lang === 'ar' ? RESTAURANT_CONFIG.brand.nameAr : RESTAURANT_CONFIG.brand.nameEn}
                onClick={handleLogoTap}
                draggable={false}
                className="h-12 w-12 select-none rounded-full bg-white object-contain p-0.5"
              />
              <div>
                <p className="font-display text-lg font-extrabold text-white">
                  {lang === 'ar' ? RESTAURANT_CONFIG.brand.nameAr : RESTAURANT_CONFIG.brand.nameEn}
                </p>
                <p className="text-xs text-[#FFD98A]">
                  {lang === 'ar'
                    ? `${RESTAURANT_CONFIG.brand.sloganAr} · ${RESTAURANT_CONFIG.brand.socialTaglineAr}`
                    : RESTAURANT_CONFIG.brand.sloganEn}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FFF8EF]/85">
              {t.footer.summary}
            </p>
          </div>

          {/* Navigation icons */}
          <div className="md:col-span-3">
            <p className="font-display text-sm font-bold text-white">{t.footer.quickLinks}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(
                [
                  ['home', t.nav.home, '/', 'home'],
                  ['menu', t.nav.menu, '/menu', undefined],
                  ['about', t.nav.about, '/', 'about'],
                  ['gallery', t.nav.gallery, '/', 'gallery'],
                  ['contact', t.nav.contact, '/', 'contact'],
                ] as const
              ).map(([id, label, route, sectionId]) => {
                const Icon = NAV_ICONS[id];
                return (
                  <a
                    key={id}
                    href={sectionId ? `#${sectionId}` : route}
                    aria-label={label}
                    title={label}
                    onClick={(e) => {
                      if (!onNavigate) return;
                      e.preventDefault();
                      onNavigate(route, sectionId);
                    }}
                    className="nav-icon inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-[#E9A83B] hover:text-[#171717]"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Branches Summary */}
          <div className="md:col-span-4 space-y-3 text-xs leading-relaxed text-[#FFF8EF]/75">
            <p className="font-display text-sm font-bold text-white">{t.footer.branchesTitle}</p>
            {RESTAURANT_CONFIG.branches.map((b) => (
              <div key={b.id} className="border-s border-white/15 ps-3">
                <p className="font-bold text-white">{b.name[lang]}</p>
                <p className="mt-0.5">{b.address[lang]}</p>
                <p dir="ltr" className="mt-0.5 tabular-nums text-[#FFD98A] text-start">
                  {[...b.landlines, ...b.mobiles].join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#FFF8EF]/80">{t.footer.rights}</p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#E9A83B] hover:text-[#E9A83B] transition-colors"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>{t.footer.backToTop}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
