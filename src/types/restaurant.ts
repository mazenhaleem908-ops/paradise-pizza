export type Language = 'ar' | 'en';

export type CurrencyCode = 'EGP';

export interface BranchInfo {
  id: 'zagazig' | 'abu_hammad';
  name: { ar: string; en: string };
  badge: { ar: string; en: string };
  address: { ar: string; en: string };
  addressNote?: { ar: string; en: string };
  landlines: string[];
  mobiles: string[];
  whatsappNumber?: string; // International format without +, e.g. 201550039332
  hours?: {
    ar: string;
    en: string;
    verified: boolean;
    sourceNote?: string;
  };
  coordinates?: {
    lat: number;
    lng: number;
    verifiedSource: string;
  };
  mapsQueryUrl: string;
}

export interface MenuSizeOption {
  id: string;
  label: { ar: string; en: string };
  price: number;
}

export interface MenuExtraOption {
  id: string;
  label: { ar: string; en: string };
  price: number; // 0 for verified free choice (e.g., white vs red sauce), >0 only when verified in menu
}

export interface MenuItem {
  id: string;
  categoryId: MenuCategoryId;
  subGroup?: { ar: string; en: string };
  name: { ar: string; en: string };
  description?: { ar: string; en: string };
  price?: number;
  sizes?: MenuSizeOption[];
  extras?: MenuExtraOption[];
  image?: string;
  imageVerifiedNote?: string;
  isFeatured?: boolean;
  available: boolean;
}

export type MenuCategoryId =
  | 'pizza'
  | 'four_seasons_meter'
  | 'grills'
  | 'sandwiches_burgers'
  | 'oriental'
  | 'special_chicken_meat'
  | 'sizzling_seafood'
  | 'pasta_rice'
  | 'appetizers_soups_salads';

export interface MenuCategory {
  id: MenuCategoryId;
  name: { ar: string; en: string };
  subtitle: { ar: string; en: string };
}

export interface CartItem {
  cartItemId: string;
  itemId: string;
  name: { ar: string; en: string };
  image?: string;
  sizeId?: string;
  sizeLabel?: { ar: string; en: string };
  basePrice: number;
  selectedExtras: MenuExtraOption[];
  quantity: number;
  specialInstructions: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  title: { ar: string; en: string };
  category: { ar: string; en: string };
  sourceNote: string;
}
