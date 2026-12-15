import { Languages, ShoppingCart } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { NAV_ICONS } from './navIcons';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';
import { ShineButton } from './motion/MotionPrimitives';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

export type AppRoute = '/' | '/menu' | '/order-received' | '/admin';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
  cartCount: number;
  onOpenCart: () => void;
  activeSection: string;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  introSettled: boolean;
}

export function Navbar({
  lang,
  onToggleLang,
  cartCount,
  onOpenCart,
  activeSection,
  currentRoute,
  onNavigate,
  introSettled,
}: NavbarProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: Array<{ id: string; label: string; route: AppRoute; sectionId?: string }> = [
    { id: 'home', label: t.nav.home, route: '/', sectionId: 'home' },
    { id: 'menu', label: t.nav.menu, route: '/menu' },
    { id: 'about', label: t.nav.about, route: '/', sectionId: 'about' },
    { id: 'gallery', label: t.nav.gallery, route: '/', sectionId: 'gallery' },
    { id: 'contact', label: t.nav.contact, route: '/', sectionId: 'contact' },
  ];

  const handleLinkClick = (item: { route: AppRoute; sectionId?: string }) => {
    onNavigate(item.route, item.sectionId);
  };

  const renderLinks = (mobile: boolean) =>
    navItems.map((item) => {
      const Icon = NAV_ICONS[item.id];
      const isActive =
        item.route === '/menu'
          ? currentRoute === '/menu' || (currentRoute === '/' && activeSection === 'menu')
          : currentRoute === '/' && activeSection === item.id;
      return (
        <a
          key={item.id}
          href={item.route === '/menu' ? '/menu' : `#${item.id}`}
          aria-label={item.label}
          aria-current={isActive ? 'page' : undefined}
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick(item);
          }}
          className={`nav-icon group relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B] ${
            isActive ? 'text-white' : 'text-[#171717] hover:bg-[#E9A83B]/20 hover:text-[#C83225]'
          }`}
        >
          {isActive && (
            <motion.span
              layoutId={prefersReducedMotion ? undefined : mobile ? 'dock-pill' : 'nav-pill'}
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#C83225]"
            />
          )}
          <Icon className="relative h-5 w-5" />
          {!mobile && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-full mt-3 whitespace-nowrap rounded-lg bg-[#171717] px-2.5 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {item.label}
            </span>
          )}
        </a>
      );
    });

  return (
    <>
    <header
      className={`sticky top-0 z-40 bg-[#C83225] transition-shadow duration-200 ${
        scrolled ? 'shadow-md shadow-[#171717]/25' : ''
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Brand Wordmark & Logo (Receives shared layoutId once BrandIntro settles) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick({ route: '/', sectionId: 'home' });
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B] rounded-lg px-1"
        >
          {introSettled ? (
            <motion.div
              layoutId={prefersReducedMotion ? undefined : 'paradise-brand-wordmark'}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2.5"
            >
              <img
                src={RESTAURANT_CONFIG.brand.logoPath}
                alt={lang === 'ar' ? RESTAURANT_CONFIG.brand.nameAr : RESTAURANT_CONFIG.brand.nameEn}
                className="h-11 w-11 rounded-full bg-white object-contain p-0.5 ring-2 ring-[#E9A83B] shrink-0"
              />
              <span dir="ltr" className="brand-word">
                Paradise
              </span>
            </motion.div>
          ) : (
            <div className="flex items-center gap-2.5 opacity-25">
              <img
                src={RESTAURANT_CONFIG.brand.logoPath}
                alt={lang === 'ar' ? RESTAURANT_CONFIG.brand.nameAr : RESTAURANT_CONFIG.brand.nameEn}
                className="h-11 w-11 rounded-full bg-white object-contain p-0.5 ring-2 ring-[#E9A83B] shrink-0"
              />
              <span dir="ltr" className="brand-word">
                Paradise
              </span>
            </div>
          )}
        </a>

        {/* Zone 2: icon navigation (desktop) */}
        <nav
          aria-label={lang === 'ar' ? 'القائمة الرئيسية' : 'Main navigation'}
          className="hidden lg:flex items-center gap-1 rounded-full border border-[#E9A83B]/40 bg-white/80 p-px shadow-sm backdrop-blur"
        >
          {renderLinks(false)}
        </nav>

        {/* Zone 3: Language Switcher, Cart & Primary Order Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.nav.langSwitchLabel}
            className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-bold text-white hover:bg-white/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
          >
            <Languages className="h-[18px] w-[18px] text-white transition-transform duration-500 group-hover:rotate-[360deg]" />
            {t.nav.langSwitch}
          </button>

          <button
            type="button"
            data-cart-target="true"
            onClick={onOpenCart}
            aria-label={`${t.nav.cart} (${cartCount})`}
            className="group relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
          >
            <ShoppingCart className="h-5 w-5 transition-transform group-hover:-rotate-12 group-hover:scale-110" />
            <motion.span
              key={cartCount}
              initial={prefersReducedMotion ? false : { scale: 1.6 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 14 }}
              className="absolute -top-1 -end-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 tabular-nums text-[11px] font-bold text-[#C83225]"
            >
              {cartCount}
            </motion.span>
          </button>

          <ShineButton
            onClick={() => onNavigate('/menu')}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-[#C83225] hover:bg-[#FFF8EF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
          >
            {t.nav.orderNow}
          </ShineButton>

        </div>
      </div>
    </header>
    <nav
      aria-label={lang === 'ar' ? 'القائمة السفلية' : 'Bottom navigation'}
      className="lg:hidden fixed bottom-3 inset-x-0 z-40 mx-auto flex w-[min(92vw,22rem)] items-center justify-around rounded-full border border-[#E9A83B]/50 bg-white/95 p-1.5 shadow-lg backdrop-blur"
    >
      {renderLinks(true)}
    </nav>
    </>

  );
}
