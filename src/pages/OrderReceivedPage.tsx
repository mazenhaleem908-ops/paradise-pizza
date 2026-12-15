import { AlertCircle, ArrowRight, ArrowLeft, Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { PreparedOrderSummary } from '../components/CartDrawer';
import { AppRoute } from '../components/Navbar';
import { AnimatedPrice, DeliverySequence, Reveal, ShineButton } from '../components/motion/MotionPrimitives';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';

interface OrderReceivedPageProps {
  lang: Language;
  preparedOrder: PreparedOrderSummary | null;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function OrderReceivedPage({
  lang,
  preparedOrder,
  onNavigate,
}: OrderReceivedPageProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const currency = lang === 'ar' ? RESTAURANT_CONFIG.currency.ar : RESTAURANT_CONFIG.currency.en;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!preparedOrder) return;
    try {
      await navigator.clipboard.writeText(preparedOrder.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const selectedBranch = preparedOrder
    ? RESTAURANT_CONFIG.branches.find((b) => b.id === preparedOrder.branchId)
    : RESTAURANT_CONFIG.branches[0];

  return (
    <section className="min-h-[75vh] bg-[#FFF8EF] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('/menu')}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#C83225] hover:text-[#171717] transition-colors"
        >
          {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
          <span>{lang === 'ar' ? 'العودة إلى المنيو' : 'Back to Menu'}</span>
        </button>

        <div className="mt-4">
          <p className="text-xs font-semibold text-[#C83225]">
            {lang === 'ar' ? 'تجهيز طلب واتساب' : 'WhatsApp Order Preparation'}
          </p>
          <Reveal
            as="h1"
            mode="mask"
            immediate
            className="mt-1.5 font-display text-3xl font-extrabold text-[#171717] sm:text-4xl"
          >
            {preparedOrder
              ? t.cart.preparedTitle
              : lang === 'ar'
                ? 'لا يوجد طلب مُعد حالياً'
                : 'No Prepared Order Found'}
          </Reveal>
        </div>

        <div className="mt-8">
          <DeliverySequence lang={lang} />
        </div>

        {preparedOrder ? (
          <div className="mt-8 space-y-6">
            {/* Honest Disclaimer Card */}
            <div className="rounded-2xl border border-[#E9A83B] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-[#C83225] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#171717]">
                    {selectedBranch?.name[lang]} ·{' '}
                    {preparedOrder.orderType === 'delivery' ? t.cart.delivery : t.cart.pickup}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#171717]/80">
                    {t.cart.preparedBody}
                  </p>
                </div>
              </div>
            </div>

            {/* Totals & Actions */}
            <div className="rounded-2xl border border-[#171717]/10 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171717]/10 pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#171717]/60">
                    {lang === 'ar' ? 'اسم العميل' : 'Customer'}
                  </p>
                  <p className="font-display text-base font-bold text-[#171717]">
                    {preparedOrder.customerName} —{' '}
                    <span dir="ltr" className="tabular-nums">
                      {preparedOrder.customerPhone}
                    </span>
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-xs font-semibold text-[#171717]/60">{t.cart.total}</p>
                  <p className="font-display text-2xl font-extrabold text-[#C83225] tabular-nums">
                    <AnimatedPrice value={preparedOrder.total} />{' '}
                    <span className="text-sm font-semibold">{currency}</span>
                  </p>
                </div>
              </div>

              <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#FFF8EF] p-4 font-sans text-xs leading-relaxed text-[#171717]/85 border border-[#171717]/10">
                {preparedOrder.message}
              </pre>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={preparedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#C83225] px-6 py-3 text-sm font-bold text-white hover:bg-[#b02b1f] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.cart.openWhatsappAgain}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#171717]/15 bg-white px-5 py-3 text-sm font-semibold text-[#171717] hover:border-[#171717]/40"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? t.cart.copied : t.cart.copyMessage}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-[#171717]/10 bg-white p-8 text-center">
            <p className="text-sm text-[#171717]/75">
              {lang === 'ar'
                ? 'أضف أصنافاً من المنيو أولاً ثم أكمل بيانات التوصيل لتجهيز رسالة واتساب.'
                : 'Add dishes from the menu first, then fill delivery details to prepare your WhatsApp order.'}
            </p>
            <div className="mt-5 flex justify-center">
              <ShineButton
                onClick={() => onNavigate('/menu')}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#C83225] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#b02b1f]"
              >
                {t.cart.browseMenu}
              </ShineButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
