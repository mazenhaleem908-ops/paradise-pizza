import { Plus, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { MouseEvent, useMemo } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, MenuItem } from '../types/restaurant';
import { MagneticFillButton, useCardTilt } from './motion/MotionPrimitives';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

interface MenuCardProps {
  item: MenuItem;
  lang: Language;
  categoryLabel: string;
  onQuickAdd: (item: MenuItem, coords?: { x: number; y: number }) => void;
  onOpenDetails: (item: MenuItem) => void;
}

export function MenuCard({
  item,
  lang,
  categoryLabel,
  onQuickAdd,
  onOpenDetails,
}: MenuCardProps) {
  const t = TRANSLATIONS[lang];
  const { canHoverDesktop, prefersReducedMotion } = useDeviceCapabilities();
  const tilt = useCardTilt(8);

  const currency = lang === 'ar' ? RESTAURANT_CONFIG.currency.ar : RESTAURANT_CONFIG.currency.en;
  const secondaryName = lang === 'ar' ? item.name.en : item.name.ar;

  const hasSizes = Boolean(item.sizes && item.sizes.length > 0);
  const displayPrice = hasSizes
    ? Math.min(...(item.sizes?.map((s) => s.price) ?? [0]))
    : (item.price ?? 0);

  // Extract up to 3 verified ingredient/feature chips directly from verified menu copy
  const ingredientChips = useMemo(() => {
    const desc = item.description?.[lang];
    if (desc) {
      const parts = desc
        .split(/[،,+&·]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 24);
      if (parts.length > 0) return parts.slice(0, 3);
    }
    const fallback: string[] = [];
    if (item.subGroup?.[lang]) fallback.push(item.subGroup[lang]);
    if (hasSizes) fallback.push(lang === 'ar' ? 'مقاسات متعددة' : 'Multiple Sizes');
    fallback.push(lang === 'ar' ? 'شامل الضريبة' : 'Tax Included');
    return fallback.slice(0, 2);
  }, [item.description, item.subGroup, hasSizes, lang]);

  const handlePrimaryAdd = (e: MouseEvent<HTMLButtonElement>) => {
    const requiresModal =
      (hasSizes && item.sizes && item.sizes.length > 1) ||
      (item.extras && item.extras.length > 0);

    if (requiresModal) {
      onOpenDetails(item);
      return;
    }

    onQuickAdd(item, { x: e.clientX, y: e.clientY });
  };

  return (
    <motion.article
      data-cursor="order"
      style={tilt.style}
      {...tilt.handlers}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#171717]/10 bg-white transition-shadow duration-200 hover:shadow-lg"
    >
      <div>
        {/* Authentic Verified Paradise Image (only shown where verified) */}
        {item.image ? (
          <button
            type="button"
            onClick={() => onOpenDetails(item)}
            className="relative block w-full overflow-hidden bg-[#FFF8EF] aspect-[4/3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C83225]"
          >
            <img
              src={item.image}
              alt={item.name[lang]}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`h-full w-full ${/appetizers|mixed-grill|sausage/.test(item.image) ? 'object-cover' : 'object-contain p-3'} transition-transform duration-300 group-hover:scale-108`}
            />
          </button>
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-[#FAF2E6]">
            <img src="/images/paradise/paradise-icon-circle.png" alt="" loading="lazy" className="h-20 w-20 opacity-60" />
            <span className="text-xs text-[#171717]/55">{lang === 'ar' ? 'صورة الصنف قريباً' : 'Photo coming soon'}</span>
          </div>
        )}

        <div className="p-5 pb-4">
          {/* Unboxed clean metadata (zero-pill discipline) */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#171717]/60">
            <span className="font-semibold text-[#C83225] truncate">
              {item.subGroup ? item.subGroup[lang] : categoryLabel}
            </span>
            {hasSizes && (
              <span className="tabular-nums whitespace-nowrap shrink-0">
                {item.sizes?.map((s) => `${s.id}: ${s.price}`).join(' / ')} {currency}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetails(item)}
            className="mt-1.5 block w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] rounded"
          >
            <h3 className="font-display text-lg font-bold leading-snug text-[#171717] group-hover:text-[#C83225] transition-colors">
              {item.name[lang]}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#171717]/55">{secondaryName}</p>
          </button>

          {item.description && (
            <p className="mt-2.5 text-sm leading-relaxed text-[#171717]/75 line-clamp-2">
              {item.description[lang]}
            </p>
          )}

          {/* Desktop hover slide-up ingredient chips (transform + opacity only) */}
          {canHoverDesktop && !prefersReducedMotion && ingredientChips.length > 0 && (
            <div className="mt-3 hidden lg:flex flex-wrap gap-1.5 translate-y-2 opacity-0 transition-all duration-250 ease-out group-hover:translate-y-0 group-hover:opacity-100">
              {ingredientChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-md bg-[#FFF8EF] border border-[#171717]/10 px-2 py-0.5 text-[11px] font-semibold text-[#171717]/80"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Price Baseline & Action Row */}
      <div className="flex items-center justify-between gap-3 border-t border-[#171717]/8 px-5 py-3.5 bg-[#FFF8EF]/55">
        <div>
          {hasSizes && item.sizes && item.sizes.length > 1 && (
            <span className="block text-[11px] font-medium text-[#171717]/60">
              {t.menu.fromPrice}
            </span>
          )}
          <span className="tabular-nums font-display text-lg font-extrabold text-[#171717]">
            {displayPrice}{' '}
            <span className="text-xs font-semibold text-[#171717]/70">{currency}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            onClick={() => onOpenDetails(item)}
            aria-label={`${t.menu.details}: ${item.name[lang]}`}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#171717]/15 bg-white px-3 py-2 text-xs font-semibold text-[#171717] hover:border-[#171717]/40 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{hasSizes || item.extras ? t.menu.details : lang === 'ar' ? 'تخصيص' : 'Options'}</span>
          </motion.button>

          <MagneticFillButton
            onClick={handlePrimaryAdd}
            ariaLabel={`${t.menu.addToCart}: ${item.name[lang]}`}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg bg-[#C83225] px-3.5 py-2 text-xs font-bold text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.menu.addToCart}</span>
          </MagneticFillButton>
        </div>
      </div>
    </motion.article>
  );
}
