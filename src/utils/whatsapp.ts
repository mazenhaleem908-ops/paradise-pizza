import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { CartItem, Language } from '../types/restaurant';

export function calculateCartItemTotal(item: CartItem): number {
  const extrasSum = item.selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
  return (item.basePrice + extrasSum) * item.quantity;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateCartItemTotal(item), 0);
}

export function validateEgyptianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^01[0125][0-9]{8}$/.test(cleaned);
}

export interface WhatsAppOrderPayload {
  lang: Language;
  branchId: 'zagazig' | 'abu_hammad';
  orderType: 'delivery' | 'pickup';
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  items: CartItem[];
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const { lang, branchId, orderType, customerName, customerPhone, deliveryAddress, notes, items } =
    payload;
  const branch = RESTAURANT_CONFIG.branches.find((b) => b.id === branchId) ?? RESTAURANT_CONFIG.branches[0];
  const subtotal = calculateCartSubtotal(items);
  const total = subtotal; // All menu prices include service & VAT; delivery fee is confirmed by branch

  if (lang === 'ar') {
    const lines: string[] = [
      'طلب جديد من موقع باراديز بيتزا ومطعم 🍕',
      '────────────────────',
      `الفرع: ${branch.name.ar}`,
      `نوع الطلب: ${orderType === 'delivery' ? 'توصيل للمنزل' : 'استلام من الفرع'}`,
      `الاسم: ${customerName.trim()}`,
      `الموبايل: ${customerPhone.trim()}`,
    ];

    if (orderType === 'delivery' && deliveryAddress.trim()) {
      lines.push(`العنوان: ${deliveryAddress.trim()}`);
    }
    if (notes.trim()) {
      lines.push(`ملاحظات عامة: ${notes.trim()}`);
    }

    lines.push('────────────────────');
    lines.push('الأصناف المطلوبة:');

    items.forEach((item, idx) => {
      const sizeStr = item.sizeLabel ? ` (${item.sizeLabel.ar})` : '';
      const extrasStr =
        item.selectedExtras.length > 0
          ? ` | التفضيل: ${item.selectedExtras
              .map((e) => (e.price > 0 ? `${e.label.ar} (+${e.price} ج.م)` : e.label.ar))
              .join('، ')}`
          : '';
      const instrStr = item.specialInstructions.trim()
        ? ` | تعليمات: ${item.specialInstructions.trim()}`
        : '';
      const lineTotal = calculateCartItemTotal(item);
      lines.push(`${idx + 1}. ${item.name.ar}${sizeStr} × ${item.quantity} = ${lineTotal} ج.م${extrasStr}${instrStr}`);
    });

    lines.push('────────────────────');
    lines.push(`المجموع الفرعي: ${subtotal} ج.م`);
    lines.push(`الإجمالي (شامل الضريبة والخدمة): ${total} ج.م`);
    lines.push('* يُرجى تأكيد توافر الأصناف ورسوم التوصيل حسب المنطقة.');
    return lines.join('\n');
  }

  const lines: string[] = [
    'New Order — Paradise Pizza & Restaurant 🍕',
    '────────────────────',
    `Branch: ${branch.name.en}`,
    `Order Type: ${orderType === 'delivery' ? 'Home Delivery' : 'Branch Pickup'}`,
    `Customer: ${customerName.trim()}`,
    `Phone: ${customerPhone.trim()}`,
  ];

  if (orderType === 'delivery' && deliveryAddress.trim()) {
    lines.push(`Delivery Address: ${deliveryAddress.trim()}`);
  }
  if (notes.trim()) {
    lines.push(`Order Notes: ${notes.trim()}`);
  }

  lines.push('────────────────────');
  lines.push('Ordered Items:');

  items.forEach((item, idx) => {
    const sizeStr = item.sizeLabel ? ` (${item.sizeLabel.en})` : '';
    const extrasStr =
      item.selectedExtras.length > 0
        ? ` | Option: ${item.selectedExtras
            .map((e) => (e.price > 0 ? `${e.label.en} (+${e.price} EGP)` : e.label.en))
            .join(', ')}`
        : '';
    const instrStr = item.specialInstructions.trim()
      ? ` | Instructions: ${item.specialInstructions.trim()}`
      : '';
    const lineTotal = calculateCartItemTotal(item);
    lines.push(
      `${idx + 1}. ${item.name.en}${sizeStr} × ${item.quantity} = ${lineTotal} EGP${extrasStr}${instrStr}`
    );
  });

  lines.push('────────────────────');
  lines.push(`Subtotal: ${subtotal} EGP`);
  lines.push(`Total (Tax & Service Included): ${total} EGP`);
  lines.push('* Please confirm item availability and delivery fee for this address.');
  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${RESTAURANT_CONFIG.socialLinks.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
