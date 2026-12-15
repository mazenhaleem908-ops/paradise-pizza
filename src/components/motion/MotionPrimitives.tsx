import {
  animate,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';
import {
  MouseEvent as ReactMouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Language } from '../../types/restaurant';
import { useDeviceCapabilities } from './useDeviceCapabilities';

// 1) Reveal & Word-by-Word MaskReveal (lines/words rise from behind clipped edge)
interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  mode?: 'mask' | 'words' | 'slide';
  as?: 'div' | 'span' | 'h1' | 'h2' | 'h3' | 'p';
  immediate?: boolean;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  mode = 'words',
  as = 'div',
  immediate = false,
}: RevealProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();

  if (prefersReducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag =
    as === 'h1'
      ? motion.h1
      : as === 'h2'
        ? motion.h2
        : as === 'h3'
          ? motion.h3
          : as === 'p'
            ? motion.p
            : as === 'span'
              ? motion.span
              : motion.div;

  // Word-by-word masked stagger reveal (preserves Arabic ligatures intact per word)
  if (mode === 'words' && typeof children === 'string') {
    const words = children.trim().split(/\s+/);
    const Tag = as;
    return (
      <Tag className={className}>
        {words.map((word, idx) => (
          // The unclipped mask is what gets observed: a fully clipped child never intersects.
          <motion.span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom me-[0.26em] last:me-0 py-[0.3em] -my-[0.3em]"
            initial="hide"
            {...(immediate
              ? { animate: 'show' }
              : { whileInView: 'show', viewport: { once: true, amount: 0.1 } })}
          >
            <motion.span
              className="inline-block"
              variants={{ hide: { y: '115%' }, show: { y: '0%' } }}
              transition={{ duration: 0.7, delay: delay + idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
            >
              {word}
            </motion.span>
          </motion.span>
        ))}
      </Tag>
    );
  }

  if (mode === 'mask' || mode === 'words') {
    return (
      <div className="overflow-hidden">
        <MotionTag
          initial={{ y: '105%', opacity: 0.01 }}
          {...(immediate
            ? { animate: { y: '0%', opacity: 1 } }
            : { whileInView: { y: '0%', opacity: 1 }, viewport: { once: true, amount: 0.15 } })}
          transition={{
            duration: 0.62,
            delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={className}
        >
          {children}
        </MotionTag>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.12 } })}
      transition={{ duration: 0.52, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// 2) ClipImageReveal (clip-path reveal + subtle zoom-out)
interface ClipImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  origin?: 'center' | 'edge';
  isRtl?: boolean;
  delay?: number;
  loading?: 'eager' | 'lazy';
  immediate?: boolean;
}

export function ClipImageReveal({
  src,
  alt,
  className = '',
  imgClassName = '',
  origin = 'center',
  isRtl = true,
  delay = 0,
  loading = 'lazy',
  immediate = false,
}: ClipImageRevealProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();

  if (prefersReducedMotion) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <img src={src} alt={alt} loading={loading} referrerPolicy="no-referrer" className={imgClassName} />
      </div>
    );
  }

  const initialClip =
    origin === 'center'
      ? 'inset(10% 10% 10% 10% round 12px)'
      : isRtl
        ? 'inset(0% 0% 0% 100%)'
        : 'inset(0% 100% 0% 0%)';

  // The unclipped wrapper is observed: a fully clipped element never intersects.
  return (
    <motion.div
      className={className}
      initial="hide"
      {...(immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.15 } })}
    >
    <motion.div
      variants={{ hide: { clipPath: initialClip, opacity: 0.6 }, show: { clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1 } }}
      transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden h-full w-full flex items-center justify-center"
    >
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        initial={{ scale: 1.09 }}
        {...(immediate
          ? { animate: { scale: 1 } }
          : { whileInView: { scale: 1 }, viewport: { once: true, amount: 0.15 } })}
        transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
        className={imgClassName}
      />
    </motion.div>
    </motion.div>
  );
}

// 3) AnimatedPrice (smooth counting transition to new numeric value)
interface AnimatedPriceProps {
  value: number;
  className?: string;
}

export function AnimatedPrice({ value, className = '' }: AnimatedPriceProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [displayValue, setDisplayValue] = useState(value);
  const motionVal = useMotionValue(value);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      motionVal.set(value);
      return;
    }

    const controls = animate(motionVal, value, {
      duration: 0.38,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, prefersReducedMotion, motionVal]);

  return <span className={`tabular-nums ${className}`}>{displayValue}</span>;
}

// 4) CartFlight (non-blocking flying orb feedback from Add button toward Cart icon)
export interface CartFlightEvent {
  id: number;
  fromX: number;
  fromY: number;
}

interface CartFlightProps {
  flights: CartFlightEvent[];
  onComplete: (id: number) => void;
}

export function CartFlight({ flights, onComplete }: CartFlightProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const cartBtn = document.querySelector('[data-cart-target="true"]');
    if (cartBtn) {
      const rect = cartBtn.getBoundingClientRect();
      setTarget({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    }
  }, [flights.length]);

  if (prefersReducedMotion || flights.length === 0 || !target) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {flights.map((flight) => (
        <motion.div
          key={flight.id}
          initial={{
            x: flight.fromX - 10,
            y: flight.fromY - 10,
            scale: 1,
            opacity: 0.95,
          }}
          animate={{
            x: target.x - 10,
            y: target.y - 10,
            scale: 0.45,
            opacity: 0,
          }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => onComplete(flight.id)}
          className="fixed top-0 left-0 h-5 w-5 rounded-full bg-[#C83225] ring-2 ring-[#E9A83B] shadow-md"
        />
      ))}
    </div>
  );
}

// 5) DeliverySequence (animated honest order status steps for /order-received)
interface DeliverySequenceProps {
  lang: Language;
}

export function DeliverySequence({ lang }: DeliverySequenceProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();

  const steps =
    lang === 'ar'
      ? [
          { num: '01', title: 'تم تجهيز تفاصيل طلبك', desc: 'الأصناف والأسعار والملاحظات جاهزة بدقة.' },
          { num: '02', title: 'أرسل الرسالة عبر واتساب', desc: 'اضغط إرسال داخل محادثة واتساب الرسمية.' },
          { num: '03', title: 'تأكيد الفرع والتوصيل', desc: 'يؤكد فريق باراديز التوفر ورسوم التوصيل حسب منطقتك.' },
        ]
      : [
          { num: '01', title: 'Order Summary Prepared', desc: 'All items, sizes, and tax-inclusive totals are formatted.' },
          { num: '02', title: 'Send in WhatsApp', desc: 'Tap Send inside the official Paradise WhatsApp chat.' },
          { num: '03', title: 'Branch Confirmation', desc: 'Paradise team confirms availability & local delivery fee.' },
        ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {steps.map((step, i) => (
        <motion.div
          key={step.num}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: prefersReducedMotion ? 0 : i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-[#171717]/10 bg-white p-5"
        >
          <span className="tabular-nums font-display text-xs font-extrabold text-[#C83225]">
            {step.num}
          </span>
          <h3 className="mt-1.5 font-display text-base font-bold text-[#171717]">{step.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#171717]/75">{step.desc}</p>
        </motion.div>
      ))}
    </div>
  );
}

// 6) useMagnetic hook (desktop hover pointer only, GPU transform only)
export function useMagnetic(strength = 0.22) {
  const { canHoverDesktop, prefersReducedMotion } = useDeviceCapabilities();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 22 });
  const springY = useSpring(y, { stiffness: 280, damping: 22 });

  const onMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLElement>) => {
      if (!canHoverDesktop || prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      x.set(relX * strength);
      y.set(relY * strength);
    },
    [canHoverDesktop, prefersReducedMotion, strength, x, y]
  );

  const onMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return {
    style: canHoverDesktop && !prefersReducedMotion ? { x: springX, y: springY } : undefined,
    handlers: { onMouseMove, onMouseLeave },
  };
}

// 7) useCardTilt hook (desktop subtle 3D tilt, GPU transform only)
export function useCardTilt(maxTilt = 4) {
  const { canHoverDesktop, prefersReducedMotion, isLowEndDevice } = useDeviceCapabilities();
  const enabled = canHoverDesktop && !prefersReducedMotion && !isLowEndDevice;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(ry, { stiffness: 220, damping: 24 });

  const onMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rx.set(-py * maxTilt * 2);
      ry.set(px * maxTilt * 2);
    },
    [enabled, maxTilt, rx, ry]
  );

  const onMouseLeave = useCallback(() => {
    rx.set(0);
    ry.set(0);
  }, [rx, ry]);

  return {
    style: enabled ? { rotateX, rotateY, transformPerspective: 900 } : undefined,
    handlers: { onMouseMove, onMouseLeave },
  };
}

// 8) ShineButton ("اطلب الآن" CTA with periodic 6-second metallic sheen)
interface ShineButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit';
}

export function ShineButton({
  children,
  onClick,
  className = '',
  type = 'button',
}: ShineButtonProps) {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const magnetic = useMagnetic(0.18);

  return (
    <motion.button
      type={type}
      onClick={onClick}
      style={magnetic.style}
      {...magnetic.handlers}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      className={`relative overflow-hidden ${className}`}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">{children}</span>
      {!prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-140%' }}
          animate={{ x: '240%' }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            repeatDelay: 5.1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
      )}
    </motion.button>
  );
}

// 9) MagneticFillButton ("Add to Cart" button that fills from cursor entry point on desktop)
interface MagneticFillButtonProps {
  children: ReactNode;
  onClick: (e: ReactMouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  className?: string;
}

export function MagneticFillButton({
  children,
  onClick,
  ariaLabel,
  className = '',
}: MagneticFillButtonProps) {
  const { canHoverDesktop, prefersReducedMotion } = useDeviceCapabilities();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleEnter = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (!canHoverDesktop || prefersReducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setOrigin({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleLeave = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (!canHoverDesktop || prefersReducedMotion || !btnRef.current) {
      setOrigin((p) => ({ ...p, active: false }));
      return;
    }
    const rect = btnRef.current.getBoundingClientRect();
    setOrigin({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: false,
    });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden ${className}`}
    >
      {canHoverDesktop && !prefersReducedMotion && (
        <span
          aria-hidden="true"
          style={{
            left: origin.x,
            top: origin.y,
            transform: `translate(-50%, -50%) scale(${origin.active ? 1 : 0})`,
          }}
          className="pointer-events-none absolute h-44 w-44 rounded-full bg-[#171717] transition-transform duration-300 ease-out"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1">
        {children}
      </span>
    </button>
  );
}
