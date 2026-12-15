import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, ShoppingBag } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CartDrawer, PreparedOrderSummary } from './components/CartDrawer';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Hero } from './components/Hero';
import { HighlightsSection } from './components/HighlightsSection';
import { MenuSection } from './components/MenuSection';
import { AppRoute, Navbar } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { BrandIntro } from './components/motion/BrandIntro';
import { CustomCursor } from './components/motion/CustomCursor';
import { CartFlight, CartFlightEvent } from './components/motion/MotionPrimitives';
import { ScrollAtmosphere } from './components/motion/ScrollAtmosphere';
import { useDeviceCapabilities } from './components/motion/useDeviceCapabilities';
import { useSiteMotion } from './components/motion/useSiteMotion';
import { useLenisScroll } from './components/motion/useLenisScroll';
import { TRANSLATIONS } from './i18n/translations';
import { ADMIN_PATH } from './config/adminRoute';
import { AdminPage } from './pages/AdminPage';
import { OrderReceivedPage } from './pages/OrderReceivedPage';
import { CartItem, Language, MenuCategoryId, MenuExtraOption, MenuItem } from './types/restaurant';

const CART_STORAGE_KEY = 'paradise_cart_v1';
const LANG_STORAGE_KEY = 'paradise_lang_v1';

const APP_BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function withBase(path: string): string {
  return APP_BASE + path;
}

function parseRouteFromPath(rawPathname: string): AppRoute {
  let pathname = rawPathname;
  if (APP_BASE && pathname.startsWith(APP_BASE)) pathname = pathname.slice(APP_BASE.length) || '/';
  if (pathname.length > 1) pathname = pathname.replace(/\/$/, '');
  if (pathname === '/menu') return '/menu';
  if (pathname === '/order-received') return '/order-received';
  if (pathname === ADMIN_PATH) return '/admin';
  return '/';
}

export default function App() {
  const { prefersReducedMotion, shouldUseLenis } = useDeviceCapabilities();

  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromPath(window.location.pathname) : '/'
  );

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<MenuCategoryId | 'all'>('all');
  const [activeProduct, setActiveProduct] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [introSettled, setIntroSettled] = useState(false);
  const [flights, setFlights] = useState<CartFlightEvent[]>([]);
  const [preparedOrder, setPreparedOrder] = useState<PreparedOrderSummary | null>(null);

  const flightSeqRef = useRef(0);
  const isAdminRoute = route === '/admin';
  const t = TRANSLATIONS[lang];

  // Enable Lenis smooth scroll on capable desktop devices, never on /admin or reduced-motion
  useLenisScroll({ enabled: shouldUseLenis && !isAdminRoute });

  useSiteMotion(!prefersReducedMotion && !isAdminRoute, `${route}-${introSettled}`);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
    return () => window.clearTimeout(id);
  }, [route, introSettled]);

  // Lets the CSS animations respect the visitor's "turn motion on" choice
  useEffect(() => {
    document.documentElement.classList.toggle('motion-on', !prefersReducedMotion);
  }, [prefersReducedMotion]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync HTML dir & lang attributes for true Arabic RTL / English LTR
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  }, [lang]);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage failures
    }
  }, [cartItems]);

  // Track active section in viewport on landing route
  useEffect(() => {
    if (route !== '/') return;
    const ids = ['home', 'menu', 'about', 'gallery', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [route]);

  const navigateTo = useCallback(
    (nextRoute: AppRoute, sectionId?: string) => {
      if (nextRoute !== route) {
        try {
          window.history.pushState({}, '', withBase(nextRoute === '/admin' ? ADMIN_PATH : nextRoute));
        } catch {
          // Ignore pushState restrictions
        }
        setRoute(nextRoute);
      }

      if (sectionId) {
        window.setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          }
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    },
    [route, prefersReducedMotion]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const triggerCartFlight = useCallback((coords?: { x: number; y: number }) => {
    if (!coords || (coords.x === 0 && coords.y === 0)) return;
    const id = ++flightSeqRef.current;
    setFlights((prev) => [...prev, { id, fromX: coords.x, fromY: coords.y }]);
  }, []);

  const addToCart = useCallback(
    (params: {
      item: MenuItem;
      sizeId?: string;
      sizeLabel?: { ar: string; en: string };
      basePrice: number;
      selectedExtras: MenuExtraOption[];
      quantity: number;
      specialInstructions: string;
      coords?: { x: number; y: number };
    }) => {
      const extrasKey = params.selectedExtras
        .map((e) => e.id)
        .sort()
        .join(',');
      const cartItemId = `${params.item.id}::${params.sizeId ?? 'std'}::${extrasKey}::${params.specialInstructions.trim()}`;

      setCartItems((prev) => {
        const existingIndex = prev.findIndex((c) => c.cartItemId === cartItemId);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + params.quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartItemId,
            itemId: params.item.id,
            name: params.item.name,
            image: params.item.image,
            sizeId: params.sizeId,
            sizeLabel: params.sizeLabel,
            basePrice: params.basePrice,
            selectedExtras: params.selectedExtras,
            quantity: params.quantity,
            specialInstructions: params.specialInstructions,
          },
        ];
      });

      triggerCartFlight(params.coords);
      showToast(`${t.menu.addedToast}: ${params.item.name[lang]}`);
    },
    [lang, showToast, t.menu.addedToast, triggerCartFlight]
  );

  const handleQuickAdd = useCallback(
    (item: MenuItem, coords?: { x: number; y: number }) => {
      const defaultSize = item.sizes?.[0];
      const basePrice = defaultSize ? defaultSize.price : (item.price ?? 0);
      addToCart({
        item,
        sizeId: defaultSize?.id,
        sizeLabel: defaultSize?.label,
        basePrice,
        selectedExtras: [],
        quantity: 1,
        specialInstructions: '',
        coords,
      });
    },
    [addToCart]
  );

  const handleUpdateQty = useCallback((cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const scrollToMenu = useCallback(() => {
    if (route !== '/' && route !== '/menu') {
      navigateTo('/menu');
      return;
    }
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [route, navigateTo, prefersReducedMotion]);

  const handleHighlightCategory = useCallback(
    (catId: MenuCategoryId) => {
      setSelectedCategory(catId);
      scrollToMenu();
    },
    [scrollToMenu]
  );

  const handleOrderPreparedRoute = useCallback(
    (summary: PreparedOrderSummary) => {
      setPreparedOrder(summary);
      setIsCartOpen(false);
      navigateTo('/order-received');
    },
    [navigateTo]
  );

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Zero-animation Admin route bypasses all motion choreography, Lenis, and CustomCursor
  if (isAdminRoute) {
    return (
      <AdminPage
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        onNavigate={(r) => navigateTo(r)}
      />
    );
  }

  return (
    <LayoutGroup>
      <div className="relative min-h-screen flex flex-col bg-[#FFF8EF] text-[#171717] overflow-x-clip">
        {prefersReducedMotion && (
          <button
            type="button"
            onClick={() => { window.location.search = '?motion=on'; }}
            className="fixed bottom-24 lg:bottom-4 left-4 z-[100] rounded-xl bg-[#C83225] px-4 py-3 text-sm font-bold text-white shadow-lg"
          >
            {lang === 'ar' ? 'الحركة متوقفة من إعدادات جهازك — شغّلها' : 'Motion is off on your device. Turn it on'}
          </button>
        )}
        <div aria-hidden="true" className="scroll-progress" />
        <ScrollAtmosphere enabled={route === '/'} />
        <CustomCursor lang={lang} enabled={!isAdminRoute} />
        <BrandIntro
          lang={lang}
          introSettled={introSettled}
          onSettled={() => setIntroSettled(true)}
        />
        <CartFlight
          flights={flights}
          onComplete={(id) => setFlights((prev) => prev.filter((f) => f.id !== id))}
        />

        <Navbar
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
          activeSection={activeSection}
          currentRoute={route}
          onNavigate={navigateTo}
          introSettled={introSettled}
        />

        <main className="relative z-10 flex-1">
          <AnimatePresence mode="wait">
            {route === '/' && (
              <motion.div
                key="route-home"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <Hero
                  key={introSettled ? 'ready' : 'intro'}
                  lang={lang}
                  onOrderClick={() => (totalCartCount > 0 ? setIsCartOpen(true) : scrollToMenu())}
                  onExploreClick={scrollToMenu}
                />

                <HighlightsSection lang={lang} onSelectCategory={handleHighlightCategory} />



                <MenuSection
                  lang={lang}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onQuickAdd={handleQuickAdd}
                  onOpenDetails={(item) => setActiveProduct(item)}
                />

                <AboutSection lang={lang} />

                <GallerySection lang={lang} />

                <ContactSection lang={lang} />
              </motion.div>
            )}

            {route === '/menu' && (
              <motion.div
                key="route-menu"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <MenuSection
                  lang={lang}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onQuickAdd={handleQuickAdd}
                  onOpenDetails={(item) => setActiveProduct(item)}
                />
                <HighlightsSection lang={lang} onSelectCategory={handleHighlightCategory} />
              </motion.div>
            )}

            {route === '/order-received' && (
              <motion.div
                key="route-order-received"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <OrderReceivedPage
                  lang={lang}
                  preparedOrder={preparedOrder}
                  onNavigate={navigateTo}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer lang={lang} onNavigate={navigateTo} />

        <ProductModal
          item={activeProduct}
          lang={lang}
          onClose={() => setActiveProduct(null)}
          onAddToCart={addToCart}
        />

        <CartDrawer
          isOpen={isCartOpen}
          lang={lang}
          items={cartItems}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onBrowseMenu={scrollToMenu}
          onOrderPreparedRoute={handleOrderPreparedRoute}
        />

        {/* Accessible Non-Blocking Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
              transition={{ duration: 0.22 }}
              className="fixed bottom-24 lg:bottom-5 start-1/2 z-40 -translate-x-1/2 rtl:translate-x-1/2 flex items-center gap-3 rounded-xl bg-[#171717] px-4 py-3 text-sm font-semibold text-white shadow-lg border border-white/15 max-w-[92vw]"
            >
              <Check className="h-4 w-4 text-[#E9A83B] shrink-0" />
              <span className="truncate">{toastMessage}</span>
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  setIsCartOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#C83225] px-2.5 py-1 text-xs font-bold text-white shrink-0"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{t.nav.cart}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
