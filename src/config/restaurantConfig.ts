import { BranchInfo } from '../types/restaurant';

export const RESTAURANT_CONFIG = {
  brand: {
    nameAr: 'باراديز بيتزا ومطعم',
    nameEn: 'Paradise Pizza & Restaurant',
    shortAr: 'باراديز',
    shortEn: 'PARADISE',
    sloganAr: 'الطعم الأصلي',
    sloganEn: 'The Original Taste',
    socialTaglineAr: 'باراديز بيحب اللمة',
    logoPath: '/images/paradise/paradise-logo.png',
    badgePath: '/images/paradise/paradise-badge.webp',
  },
  currency: {
    code: 'EGP' as const,
    ar: 'ج.م',
    en: 'EGP',
  },
  taxPolicy: {
    ar: 'جميع الأسعار شاملة الخدمة وضريبة القيمة المضافة',
    en: 'All prices include service charge and VAT',
  },
  menuUpdatedAt: '2026-05-28',
  verifiedOffers: [
    {
      id: 'meter-pizza-combo',
      title: {
        ar: 'عرض بيتزا المتر الرسمي',
        en: 'Official 1-Meter Pizza Bundle',
      },
      description: {
        ar: 'أي بيتزا متر عليها ٤ بيبسي + ٢ سلطة من اختيارك — متوفر طوال الوقت ضمن المنيو الرسمي.',
        en: 'Every 1-Meter Pizza includes 4 Pepsi cans + 2 salads of your choice, as printed on the official menu.',
      },
      badge: { ar: 'ضمن المنيو الرسمي', en: 'Printed Menu Deal' },
      image: '/images/paradise/meter-pizza.webp',
    },
    {
      id: 'stuffed-crust-blend',
      title: {
        ar: 'جميع أنواع البيتزا ستافت كراست',
        en: 'Stuffed Crust & Signature Cheese Blend',
      },
      description: {
        ar: 'جميع أنواع البيتزا يُضاف إليها صوص البيتزا الأصلي بخلطة باراديز مع جبنة رومي وشيدر وموتزاريلا.',
        en: 'Every Paradise pizza features stuffed crust, Paradise’s original pizza sauce, and a Roumy, Cheddar & Mozzarella cheese blend.',
      },
      badge: { ar: 'ميزة أساسية', en: 'Signature Standard' },
      image: '/images/paradise/four-seasons-pizza.webp',
    },
  ],
  pendingConfirmationNotes: {
    drinksAndDesserts: {
      ar: 'ملاحظة: المشروبات الساخنة والباردة والحلويات (مثل التشيز كيك) مذكورة في تعريف المطعم، لكن أسعارها غير مدرجة في نسخة المنيو المطبوعة (٢٠٢٦) وتنتظر التأكيد من الإدارة.',
      en: 'Note: Hot & cold beverages and desserts (such as cheesecake) are part of the restaurant’s offerings, but itemized 2026 prices were not printed in the verified menu sheets and are pending owner confirmation.',
    },
  },
  socialLinks: {
    linktree: 'https://linktr.ee/paradise.restaurant',
    facebook: 'https://www.facebook.com/Paradise.Zag',
    instagram: 'https://www.instagram.com/paradise.zag',
    tiktok: 'https://www.tiktok.com/@pizza.paradise.1',
    whatsappUrl: 'https://wa.me/201550039332',
    whatsappNumber: '201550039332',
  },
  branches: [
    {
      id: 'zagazig',
      name: {
        ar: 'فرع الزقازيق (الفرع الرئيسي)',
        en: 'Zagazig Branch (Main)',
      },
      badge: {
        ar: 'توصيل واستلام + واتساب مباشر',
        en: 'Delivery, Pickup & Direct WhatsApp',
      },
      address: {
        ar: 'شارع طلعت حرب — برج سلمى (أعلى كنتاكي) — الدور الثاني، الزقازيق، الشرقية',
        en: 'Talaat Harb St., Salma Tower (Above KFC), 2nd Floor, Zagazig, Ash Sharqia',
      },
      addressNote: {
        ar: 'يُشار إليه أيضاً في الأدلة العامة بـ 1 شارع طلعت حرب / برج كنتاكي — وسط البلد / الحريري.',
        en: 'Also listed on public directories as 1 Talaat Harb St. / Kentucky Tower, Downtown Zagazig.',
      },
      landlines: ['0552365855', '0552385855'],
      mobiles: ['01550039331', '01550039332'],
      whatsappNumber: '201550039332',
      hours: {
        ar: 'يومياً من ١٠:٠٠ صباحاً حتى ٢:٠٠ بعد منتصف الليل',
        en: 'Daily from 10:00 AM to 2:00 AM',
        verified: true,
        sourceNote: 'Public listing (FindGlocal / Restaurant directories)',
      },
      coordinates: {
        lat: 30.5868,
        lng: 31.5031,
        verifiedSource: 'FindGlocal public map data',
      },
      mapsQueryUrl: 'https://www.google.com/maps/search/?api=1&query=30.5868,31.5031',
    },
    {
      id: 'abu_hammad',
      name: {
        ar: 'فرع أبو حماد',
        en: 'Abu Hammad Branch',
      },
      badge: {
        ar: 'دليفري مول سيتي زون',
        en: 'City Zone Mall Delivery',
      },
      address: {
        ar: 'مول سيتي زون — خلف مركز الشرطة، أبو حماد، الشرقية',
        en: 'City Zone Mall, Behind Police Station, Abu Hammad, Ash Sharqia',
      },
      landlines: [],
      mobiles: ['01070779306', '01070779307'],
      hours: {
        ar: 'مواعيد العمل الدقيقة لهذا الفرع بانتظار التأكيد من الإدارة',
        en: 'Exact branch hours pending owner confirmation',
        verified: false,
      },
      mapsQueryUrl:
        'https://www.google.com/maps/search/?api=1&query=City+Zone+Mall+Abu+Hammad+Sharqia+Egypt',
    },
  ] satisfies BranchInfo[],
};
