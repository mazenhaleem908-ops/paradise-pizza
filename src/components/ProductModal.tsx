import { Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MouseEvent, useEffect, useState } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, MenuExtraOption, MenuItem } from '../types/restaurant';
import { AnimatedPrice } from './motion/MotionPrimitives';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

interface ProductModalProps {
  item: MenuItem | null;
  lang: Language;
  onClose: () => void;
  onAddToCart: (params: {
    item: MenuItem;
    sizeId?: string;
    sizeLabel?: { ar: string; en: string };
    basePrice: number;
    selectedExtras: MenuExtraOption[];
    quantity: number;
    specialInstructions: string;
    coords?: { x: number; y: number };
  }) => void;
}

export function ProductModal({ item, lang, onClose, onAddToCart }: ProductModalProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion } = useDeviceCapabilities();
  const currency = lang === 'ar' ? RESTAURANT_CONFIG.currency.ar : RESTAURANT_CONFIG.currency.en;

  const [selectedSizeId, setSelectedSizeId] = useState<string | undefined>(undefined);
  const [selectedExtras, setSelectedExtras] = useState<MenuExtraOption[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!item) return;
    setSelectedSizeId(item.sizes && item.sizes.length > 0 ? item.sizes[0].id : undefined);
    setSelectedExtras(item.extras && item.extras.length > 0 ? [item.extras[0]] : []);
    setQuantity(1);
    setNotes('');
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  const activeSize = item?.sizes?.find((s) => s.id === selectedSizeId) ?? item?.sizes?.[0];
  const basePrice = activeSize ? activeSize.price : (item?.price ?? 0);
  const extrasSum = selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
  const totalPrice = (basePrice + extrasSum) * quantity;

  const toggleExtra = (extra: MenuExtraOption) => {
    setSelectedExtras([extra]);
  };

  const handleConfirm = (e: MouseEvent<HTMLButtonElement>) => {
    if (!item) return;
    onAddToCart({
      item,
      sizeId: activeSize?.id,
      sizeLabel: activeSize?.label,
      basePrice,
      selectedExtras,
      quantity,
      specialInstructions: notes,
      coords: { x: e.clientX, y: e.clientY },
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#171717]/70 p-0 sm:p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 140, scale: 0.82 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 90, scale: 0.88 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white text-[#171717] shadow-2xl"
          >
            {/* Close Button */}
            <motion.button
              type="button"
              onClick={onClose}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              aria-label={t.modal.close}
              className="absolute top-4 end-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 border border-[#171717]/15 text-[#171717] hover:bg-[#171717] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225]"
            >
              <X className="h-5 w-5" />
            </motion.button>

            {/* Authentic Verified Image if available */}
            {item.image && (
              <div className="w-full bg-[#FFF8EF] border-b border-[#171717]/10 p-6 flex items-center justify-center overflow-hidden">
                <motion.img
                  src={item.image}
                  alt={item.name[lang]}
                  referrerPolicy="no-referrer"
                  initial={prefersReducedMotion ? false : { scale: 1.07, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="max-h-60 w-auto object-contain"
                />
              </div>
            )}

            <div className="p-6 sm:p-7">
              <p className="text-xs font-semibold text-[#C83225]">
                {item.subGroup ? item.subGroup[lang] : t.modal.taxIncluded}
              </p>
              <h3 id="product-modal-title" className="mt-1 font-display text-2xl font-extrabold text-[#171717]">
                {item.name[lang]}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#171717]/55">
                {lang === 'ar' ? item.name.en : item.name.ar}
              </p>

              {item.description && (
                <p className="mt-3 text-sm leading-relaxed text-[#171717]/80">
                  {item.description[lang]}
                </p>
              )}

              {/* Size Selector */}
              {item.sizes && item.sizes.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-bold text-[#171717]">{t.modal.chooseSize}</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    {item.sizes.map((size) => {
                      const isActive = (activeSize?.id ?? '') === size.id;
                      return (
                        <motion.button
                          key={size.id}
                          type="button"
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                          onClick={() => setSelectedSizeId(size.id)}
                          className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] ${
                            isActive
                              ? 'border-[#C83225] bg-[#C83225]/5 text-[#C83225]'
                              : 'border-[#171717]/15 bg-white text-[#171717] hover:border-[#171717]/35'
                          }`}
                        >
                          <span>{size.label[lang]}</span>
                          <span className="tabular-nums font-bold">
                            {size.price} {currency}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Verified Preparation Options (no fabricated prices) */}
              {item.extras && item.extras.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-bold text-[#171717]">{t.modal.chooseOption}</p>
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.extras.map((extra) => {
                      const isSelected = selectedExtras.some((e) => e.id === extra.id);
                      return (
                        <motion.button
                          key={extra.id}
                          type="button"
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                          onClick={() => toggleExtra(extra)}
                          className={`flex min-h-[44px] items-center justify-between rounded-xl border px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83225] ${
                            isSelected
                              ? 'border-[#171717] bg-[#171717] text-white'
                              : 'border-[#171717]/15 bg-white text-[#171717] hover:border-[#171717]/35'
                          }`}
                        >
                          <span>{extra.label[lang]}</span>
                          {extra.price > 0 && (
                            <span className="tabular-nums text-xs">
                              +{extra.price} {currency}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Stepper */}
              <div className="mt-6 flex items-center justify-between rounded-xl border border-[#171717]/10 bg-[#FFF8EF] px-4 py-3">
                <span className="text-sm font-bold text-[#171717]">{t.modal.quantity}</span>
                <div className="flex items-center gap-3">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#171717]/15 bg-white text-[#171717] hover:border-[#171717]/40"
                  >
                    <Minus className="h-4 w-4" />
                  </motion.button>
                  <motion.span
                    key={quantity}
                    initial={prefersReducedMotion ? false : { scale: 1.2 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.18 }}
                    className="tabular-nums w-8 text-center font-display text-base font-extrabold text-[#171717]"
                  >
                    {quantity}
                  </motion.span>
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#171717]/15 bg-white text-[#171717] hover:border-[#171717]/40"
                  >
                    <Plus className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>

              {/* Special Instructions */}
              <div className="mt-5">
                <label htmlFor="item-notes" className="block text-sm font-bold text-[#171717]">
                  {t.modal.notesLabel}
                </label>
                <textarea
                  id="item-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.modal.notesPlaceholder}
                  className="mt-2 w-full rounded-xl border border-[#171717]/15 bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-[#171717]/45 focus:border-[#C83225] focus:outline-none focus:ring-2 focus:ring-[#C83225]/20"
                />
              </div>

              {/* Footer CTA with Real-time Total */}
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#171717]/10 pt-5">
                <div>
                  <p className="text-xs font-medium text-[#171717]/65">{t.modal.itemTotal}</p>
                  <p className="tabular-nums font-display text-2xl font-extrabold text-[#171717]">
                    <AnimatedPrice value={totalPrice} />{' '}
                    <span className="text-sm font-semibold">{currency}</span>
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  onClick={handleConfirm}
                  className="inline-flex min-h-[48px] flex-1 max-w-xs items-center justify-center rounded-xl bg-[#C83225] px-6 py-3 text-base font-bold text-white hover:bg-[#b02b1f] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A83B]"
                >
                  {t.modal.addButton}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
