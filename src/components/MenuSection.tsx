import { Info, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, MenuCategoryId, MenuItem } from '../types/restaurant';
import { MenuList } from './MenuList';
import { Reveal } from './motion/MotionPrimitives';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

interface MenuSectionProps {
  lang: Language;
  selectedCategory: MenuCategoryId | 'all';
  onSelectCategory: (category: MenuCategoryId | 'all') => void;
  onQuickAdd: (item: MenuItem, coords?: { x: number; y: number }) => void;
  onOpenDetails: (item: MenuItem) => void;
}

export function MenuSection({
  lang,
  selectedCategory,
  onSelectCategory,
  onQuickAdd,
  onOpenDetails,
}: MenuSectionProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSticky, setIsSticky] = useState(false);
  const [direction, setDirection] = useState(1);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const prevCatIndexRef = useRef<number>(0);

  const isRtl = lang === 'ar';

  const categoryOrder: Array<MenuCategoryId | 'all'> = useMemo(
    () => ['all', ...MENU_CATEGORIES.map((c) => c.id)],
    []
  );

  // Detect when category bar becomes sticky below the Navbar
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSticky(!entry.isIntersecting);
      },
      { rootMargin: '-64px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const handleCategorySwitch = (nextCat: MenuCategoryId | 'all') => {
    const nextIdx = categoryOrder.indexOf(nextCat);
    const prevIdx = prevCatIndexRef.current;
    const rawDir = nextIdx >= prevIdx ? 1 : -1;
    setDirection(isRtl ? -rawDir : rawDir);
    prevCatIndexRef.current = nextIdx;
    onSelectCategory(nextCat);
  };

  const categoryMap = useMemo(() => {
    const map = new Map<MenuCategoryId, (typeof MENU_CATEGORIES)[number]>();
    MENU_CATEGORIES.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (item.available === false) return false;
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.ar.toLowerCase().includes(q) ||
        item.name.en.toLowerCase().includes(q) ||
        (item.description?.ar.toLowerCase().includes(q) ?? false) ||
        (item.description?.en.toLowerCase().includes(q) ?? false) ||
        (item.subGroup?.ar.toLowerCase().includes(q) ?? false) ||
        (item.subGroup?.en.toLowerCase().includes(q) ?? false)
      );
    });
  }, [searchQuery, selectedCategory]);

  const activeCategoryObj =
    selectedCategory === 'all' ? null : categoryMap.get(selectedCategory) ?? null;

  return (
    <section id="menu" className="bg-[#FFF8EF] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Search Input */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Reveal
              as="h2"
              mode="words"
              className="mt-1.5 font-display text-3xl font-extrabold text-[#171717] sm:text-4xl"
            >
              {t.menu.title}
            </Reveal>
          </div>

          {/* Search Bar */}
          <div className="w-full lg:w-96 shrink-0">
            <label htmlFor="menu-search" className="sr-only">
              {t.menu.searchPlaceholder}
            </label>
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#171717]/50" />
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.menu.searchPlaceholder}
                className="min-h-[46px] w-full rounded-xl border border-[#171717]/15 bg-white ps-10 pe-10 py-2.5 text-sm text-[#171717] placeholder:text-[#171717]/45 focus:border-[#C83225] focus:outline-none focus:ring-2 focus:ring-[#C83225]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t.menu.clearSearch}
                  className="absolute end-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#171717]/60 hover:bg-[#171717]/5 hover:text-[#171717]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Observer Sentinel */}
        <div ref={sentinelRef} aria-hidden="true" className="mt-6 h-px w-full" />
      </div>

      {/* Sticky Category Filter Bar (compacts + backdrop-blur once stuck) */}
      <div
        className={`sticky top-[68px] lg:top-[64px] z-30 transition-all duration-200 ${
          isSticky
            ? 'bg-[#FFF8EF]/88 backdrop-blur-md border-y border-[#171717]/10 shadow-xs py-2'
            : 'py-2'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'أقسام المنيو' : 'Menu categories'}
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => handleCategorySwitch('all')}
              className={`relative rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] ${
                isSticky ? 'min-h-[38px] py-1.5' : 'min-h-[42px] py-2'
              } ${
                selectedCategory === 'all'
                  ? 'text-white'
                  : 'bg-white text-[#171717]/80 border border-[#171717]/10 hover:border-[#171717]/30 hover:text-[#171717]'
              }`}
            >
              {selectedCategory === 'all' && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : 'active-category-pill'}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-xl bg-[#171717]"
                />
              )}
              <span className="relative z-10">{t.menu.allCategories}</span>
            </button>

            {MENU_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategorySwitch(category.id)}
                  className={`relative rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] ${
                    isSticky ? 'min-h-[38px] py-1.5' : 'min-h-[42px] py-2'
                  } ${
                    isSelected
                      ? 'text-white'
                      : 'bg-white text-[#171717]/80 border border-[#171717]/10 hover:border-[#171717]/30 hover:text-[#171717]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'active-category-pill'}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-xl bg-[#C83225]"
                    />
                  )}
                  <span className="relative z-10">{category.name[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Active Category Description & Count */}

        {/* Directional Stagger Grid on Category Switch */}
        {filteredItems.length > 0 ? (
          <MenuList
            key={selectedCategory}
            items={filteredItems}
            lang={lang}
            onQuickAdd={onQuickAdd}
            onOpenDetails={onOpenDetails}
          />
        ) : (
          <div className="mt-10 rounded-2xl border border-[#171717]/10 bg-white px-6 py-12 text-center">
            <p className="font-display text-lg font-bold text-[#171717]">{t.menu.emptyTitle}</p>
            <p className="mt-1.5 text-sm text-[#171717]/70">{t.menu.emptyBody}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleCategorySwitch('all');
              }}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#171717] px-5 py-2 text-sm font-semibold text-white hover:bg-[#171717]/90"
            >
              {t.menu.allCategories}
            </button>
          </div>
        )}

        {/* Transparent Accuracy Notice for Unpriced Drinks & Desserts */}
        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[#E9A83B]/45 bg-white p-5">
          <Info className="h-5 w-5 text-[#C83225] shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed text-[#171717]/80">
            {RESTAURANT_CONFIG.pendingConfirmationNotes.drinksAndDesserts[lang]}
          </p>
        </div>
      </div>
    </section>
  );
}
