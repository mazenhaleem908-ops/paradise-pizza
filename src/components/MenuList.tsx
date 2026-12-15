import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { MENU_CATEGORIES } from '../data/menuData';
import { Language, MenuItem } from '../types/restaurant';

interface Props {
  items: MenuItem[];
  lang: Language;
  onQuickAdd: (item: MenuItem, coords?: { x: number; y: number }) => void;
  onOpenDetails: (item: MenuItem) => void;
}

/** Printed-menu layout: one photo per section, dishes listed with dotted price leaders. */
export function MenuList({ items, lang, onQuickAdd, onOpenDetails }: Props) {
  const currency = lang === 'ar' ? 'ج.م' : 'EGP';
  return (
    <div className="space-y-16 pt-8">
      {MENU_CATEGORIES.map((cat) => {
        const list = items.filter((i) => i.categoryId === cat.id);
        if (!list.length) return null;
        const hero =
          list.find((i) => i.image?.includes('supreme')) ?? list.find((i) => i.image);
        return (
          <div key={cat.id}>
            <h3 className="mb-6 flex items-center gap-4 font-display text-2xl font-extrabold text-[#C83225] sm:text-3xl">
              <span className="h-px flex-1 bg-[#E9A83B]/60" />
              {cat.name[lang]}
              <span className="h-px flex-1 bg-[#E9A83B]/60" />
            </h3>
            <div className={hero ? 'grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]' : ''}>
              {hero?.image && (
                <div className="self-start lg:sticky lg:top-44">
                  <motion.img
                    src={hero.image}
                    alt={hero.name[lang]}
                    initial={{ opacity: 0, rotate: -25, scale: 0.8 }}
                    whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="mx-auto max-h-80 w-full object-contain drop-shadow-xl"
                  />
                </div>
              )}
              <ul className={`grid content-start gap-x-10 gap-y-5 ${hero ? 'xl:grid-cols-2' : 'md:grid-cols-2'}`}>
                {list.map((item) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                    className="flex items-start gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <button type="button" onClick={() => onOpenDetails(item)} className="flex w-full items-baseline gap-2 text-start hover:text-[#C83225]">
                        <span className="font-display text-base font-bold">{item.name[lang]}</span>
                        <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-[#171717]/25" />
                        <span className="shrink-0 tabular-nums text-sm font-bold">
                          {item.sizes?.length
                            ? item.sizes.map((s) => `${s.id} ${s.price}`).join(' / ')
                            : item.price}{' '}
                          {currency}
                        </span>
                      </button>
                      {item.description && (
                        <p className="mt-1 text-xs leading-relaxed text-[#171717]/65">{item.description[lang]}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={`${lang === 'ar' ? 'أضف للسلة' : 'Add to cart'}: ${item.name[lang]}`}
                      onClick={(e) => onQuickAdd(item, { x: e.clientX, y: e.clientY })}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C83225] text-white hover:bg-[#171717]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
