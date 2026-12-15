import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { CartItem, Language } from '../types/restaurant';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartItemTotal,
  calculateCartSubtotal,
  validateEgyptianPhone,
} from '../utils/whatsapp';
import { AnimatedPrice } from './motion/MotionPrimitives';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

export interface PreparedOrderSummary {
  branchId: 'zagazig' | 'abu_hammad';
  orderType: 'delivery' | 'pickup';
  customerName: string;
  customerPhone: string;
  total: number;
  message: string;
  whatsappUrl: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  lang: Language;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onBrowseMenu: () => void;
  onOrderPreparedRoute: (summary: PreparedOrderSummary) => void;
}

export function CartDrawer({
  isOpen,
  lang,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseMenu,
  onOrderPreparedRoute,
}: CartDrawerProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion } = useDeviceCapabilities();
  const currency = lang === 'ar' ? RESTAURANT_CONFIG.currency.ar : RESTAURANT_CONFIG.currency.en;
  const isRtl = lang === 'ar';

  const [step, setStep] = useState<'cart' | 'checkout' | 'prepared'>('cart');
  const [branchId, setBranchId] = useState<'zagazig' | 'abu_hammad'>('zagazig');
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string }>({});
  const [preparedMessage, setPreparedMessage] = useState('');
  const [preparedUrl, setPreparedUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (items.length === 0 && step !== 'prepared') {
      setStep('cart');
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, items.length, step, onClose]);

  const subtotal = calculateCartSubtotal(items);
  const total = subtotal;

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; phone?: string; address?: string } = {};
    if (customerName.trim().length < 2) {
      nextErrors.name = t.cart.errors.name;
    }
    if (!validateEgyptianPhone(customerPhone)) {
      nextErrors.phone = t.cart.errors.phone;
    }
    if (orderType === 'delivery' && deliveryAddress.trim().length < 5) {
      nextErrors.address = t.cart.errors.address;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const msg = buildWhatsAppOrderMessage({
      lang,
      branchId,
      orderType,
      customerName,
      customerPhone,
      deliveryAddress,
      notes,
      items,
    });
    const url = buildWhatsAppUrl(msg);
    setPreparedMessage(msg);
    setPreparedUrl(url);
    setStep('prepared');

    onOrderPreparedRoute({
      branchId,
      orderType,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      total,
      message: msg,
      whatsappUrl: url,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked by browser permissions
    }
  };

  const abuHammadBranch = RESTAURANT_CONFIG.branches.find((b) => b.id === 'abu_hammad');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.cart.title}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#171717]/65 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: isRtl ? '-100%' : '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col bg-[#FFF8EF] text-[#171717] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#171717]/10 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#C83225]" />
                <h2 className="font-display text-lg font-extrabold text-[#171717]">
                  {step === 'checkout' ? t.cart.formTitle : t.cart.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.modal.close}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#171717]/15 text-[#171717] hover:bg-[#171717] hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 && step !== 'prepared' ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white border border-[#171717]/10">
                    <ShoppingBag className="h-7 w-7 text-[#171717]/40" />
                  </div>
                  <p className="mt-4 font-display text-lg font-bold text-[#171717]">
                    {t.cart.emptyTitle}
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#171717]/70">{t.cart.emptyBody}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseMenu();
                    }}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#C83225] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#b02b1f]"
                  >
                    {t.cart.browseMenu}
                  </button>
                </div>
              ) : step === 'cart' ? (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((item, idx) => {
                      const lineTotal = calculateCartItemTotal(item);
                      return (
                        <motion.div
                          key={item.cartItemId}
                          layout={!prefersReducedMotion}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                          transition={{
                            duration: 0.22,
                            delay: prefersReducedMotion ? 0 : Math.min(idx * 0.03, 0.15),
                          }}
                          className="rounded-xl border border-[#171717]/10 bg-white p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-display text-base font-bold text-[#171717]">
                                {item.name[lang]}
                              </h3>
                              {item.sizeLabel && (
                                <p className="text-xs font-medium text-[#171717]/65 mt-0.5">
                                  {item.sizeLabel[lang]}
                                </p>
                              )}
                              {item.selectedExtras.length > 0 && (
                                <p className="text-xs text-[#C83225] mt-1">
                                  {item.selectedExtras
                                    .map((ex) =>
                                      ex.price > 0
                                        ? `${ex.label[lang]} (+${ex.price} ${currency})`
                                        : ex.label[lang]
                                    )
                                    .join(' · ')}
                                </p>
                              )}
                              {item.specialInstructions && (
                                <p className="text-xs text-[#171717]/70 mt-1 italic">
                                  &ldquo;{item.specialInstructions}&rdquo;
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartItemId)}
                              aria-label={`${t.cart.remove}: ${item.name[lang]}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#171717]/45 hover:bg-[#C83225]/10 hover:text-[#C83225]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-[#171717]/8 pt-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartItemId, -1)}
                                aria-label={lang === 'ar' ? 'إنقاص' : 'Decrease'}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#171717]/15 bg-[#FFF8EF] text-[#171717]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <motion.span
                                key={item.quantity}
                                initial={prefersReducedMotion ? false : { scale: 1.24 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.18 }}
                                className="tabular-nums w-6 text-center text-sm font-bold"
                              >
                                {item.quantity}
                              </motion.span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartItemId, 1)}
                                aria-label={lang === 'ar' ? 'زيادة' : 'Increase'}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#171717]/15 bg-[#FFF8EF] text-[#171717]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="tabular-nums font-display text-base font-extrabold text-[#171717]">
                              <AnimatedPrice value={lineTotal} />{' '}
                              <span className="text-xs font-semibold">{currency}</span>
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-semibold text-[#171717]/60 hover:text-[#C83225] underline underline-offset-4 pt-1"
                  >
                    {t.cart.clearCart}
                  </button>
                </div>
              ) : step === 'checkout' ? (
                <form id="paradise-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
                  {/* Branch Selection */}
                  <div>
                    <p className="text-xs font-bold text-[#171717]">{t.cart.branchLabel}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {RESTAURANT_CONFIG.branches.map((branch) => {
                        const active = branchId === branch.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            onClick={() => setBranchId(branch.id)}
                            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                              active
                                ? 'border-[#C83225] bg-[#C83225] text-white'
                                : 'border-[#171717]/15 bg-white text-[#171717]'
                            }`}
                          >
                            {branch.name[lang]}
                          </button>
                        );
                      })}
                    </div>

                    {branchId === 'abu_hammad' && abuHammadBranch && (
                      <div className="mt-2.5 rounded-xl border border-[#E9A83B] bg-white p-3 text-xs leading-relaxed text-[#171717]/85">
                        <p>{t.cart.abuHammadWarning}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {abuHammadBranch.mobiles.map((num) => (
                            <a
                              key={num}
                              href={`tel:${num}`}
                              dir="ltr"
                              className="inline-flex items-center gap-1 rounded-lg bg-[#171717] px-2.5 py-1.5 font-bold text-white tabular-nums"
                            >
                              <Phone className="h-3 w-3 text-[#E9A83B]" />
                              {num}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Order Type */}
                  <div>
                    <p className="text-xs font-bold text-[#171717]">{t.cart.orderTypeLabel}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setOrderType('delivery')}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                          orderType === 'delivery'
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : 'border-[#171717]/15 bg-white text-[#171717]'
                        }`}
                      >
                        {t.cart.delivery}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType('pickup')}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                          orderType === 'pickup'
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : 'border-[#171717]/15 bg-white text-[#171717]'
                        }`}
                      >
                        {t.cart.pickup}
                      </button>
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-bold text-[#171717]">
                      {t.cart.nameLabel}
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.cart.namePlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#171717]/15 bg-white px-3.5 text-sm text-[#171717] focus:border-[#C83225] focus:outline-none"
                    />
                    {errors.name && <p className="mt-1 text-xs font-medium text-[#C83225]">{errors.name}</p>}
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-bold text-[#171717]">
                      {t.cart.phoneLabel}
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      dir="ltr"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={t.cart.phonePlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#171717]/15 bg-white px-3.5 text-sm text-[#171717] focus:border-[#C83225] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs font-medium text-[#C83225]">{errors.phone}</p>
                    )}
                  </div>

                  {/* Address (if delivery) */}
                  {orderType === 'delivery' && (
                    <div>
                      <label htmlFor="checkout-address" className="block text-xs font-bold text-[#171717]">
                        {t.cart.addressLabel}
                      </label>
                      <textarea
                        id="checkout-address"
                        rows={2}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder={t.cart.addressPlaceholder}
                        className="mt-1.5 w-full rounded-xl border border-[#171717]/15 bg-white px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#C83225] focus:outline-none"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs font-medium text-[#C83225]">{errors.address}</p>
                      )}
                    </div>
                  )}

                  {/* Optional Notes */}
                  <div>
                    <label htmlFor="checkout-notes" className="block text-xs font-bold text-[#171717]">
                      {t.cart.notesLabel}
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.cart.notesPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-[#171717]/15 bg-white px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#C83225] focus:outline-none"
                    />
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E9A83B] bg-white p-5">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-[#C83225] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display text-base font-extrabold text-[#171717]">
                          {t.cart.preparedTitle}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#171717]/80">
                          {t.cart.preparedBody}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#171717]/10 bg-white p-4">
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#171717]/85">
                      {preparedMessage}
                    </pre>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <a
                      href={preparedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C83225] px-5 py-3 text-sm font-bold text-white hover:bg-[#b02b1f]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>{t.cart.openWhatsappAgain}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#171717]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#171717] hover:border-[#171717]/40"
                    >
                      {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? t.cart.copied : t.cart.copyMessage}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            {(items.length > 0 || step === 'prepared') && (
              <div className="border-t border-[#171717]/10 bg-white p-5">
                {step !== 'prepared' && (
                  <>
                    <div className="flex items-center justify-between text-sm text-[#171717]/75">
                      <span>{t.cart.subtotal}</span>
                      <span className="tabular-nums font-semibold">
                        <AnimatedPrice value={subtotal} /> {currency}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="font-display text-base font-extrabold text-[#171717]">
                        {t.cart.total}
                      </span>
                      <span className="tabular-nums font-display text-xl font-extrabold text-[#C83225]">
                        <AnimatedPrice value={total} /> {currency}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#171717]/60">
                      {t.cart.taxNote}
                    </p>
                  </>
                )}

                <div className="mt-4 flex gap-2.5">
                  {step === 'cart' && (
                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="min-h-[48px] w-full rounded-xl bg-[#C83225] px-5 py-3 text-sm font-bold text-white hover:bg-[#b02b1f] transition-colors"
                    >
                      {t.cart.checkoutCta}
                    </button>
                  )}

                  {step === 'checkout' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setStep('cart')}
                        className="min-h-[48px] rounded-xl border border-[#171717]/15 bg-white px-4 py-3 text-sm font-semibold text-[#171717] hover:border-[#171717]/40"
                      >
                        {t.cart.backToCart}
                      </button>
                      <button
                        type="submit"
                        form="paradise-checkout-form"
                        className="min-h-[48px] flex-1 rounded-xl bg-[#C83225] px-5 py-3 text-sm font-bold text-white hover:bg-[#b02b1f] transition-colors"
                      >
                        {t.cart.prepareWhatsapp}
                      </button>
                    </>
                  )}

                  {step === 'prepared' && (
                    <button
                      type="button"
                      onClick={() => setStep('cart')}
                      className="min-h-[44px] w-full rounded-xl border border-[#171717]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#171717] hover:border-[#171717]/40"
                    >
                      {t.cart.backToCart}
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
