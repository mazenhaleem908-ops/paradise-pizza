import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { GALLERY_ITEMS } from '../data/galleryData';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/restaurant';
import { HorizontalGallery } from './motion/HorizontalGallery';
import { useDeviceCapabilities } from './motion/useDeviceCapabilities';

interface GallerySectionProps {
  lang: Language;
}

export function GallerySection({ lang }: GallerySectionProps) {
  const t = TRANSLATIONS[lang];
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : lang === 'ar'
              ? (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
              : (prev + 1) % GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : lang === 'ar'
              ? (prev + 1) % GALLERY_ITEMS.length
              : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, lang]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section id="gallery" className="bg-[#FFF8EF] py-14 sm:py-20">
      <HorizontalGallery
        items={GALLERY_ITEMS}
        lang={lang}
        eyebrow={t.gallery.eyebrow}
        title={t.gallery.title}
        subtitle={t.gallery.subtitle}
        onSelectIndex={setActiveIndex}
      />

      {/* Keyboard-Accessible Lightbox */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title[lang]}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/90 p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIndex(null);
            }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#171717] border border-white/15 text-white"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#E9A83B]">{activeItem.category[lang]}</p>
                  <h3 className="font-display text-base font-bold text-white">
                    {activeItem.title[lang]}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label={t.gallery.closeLightbox}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative flex items-center justify-center bg-[#111111] p-4 sm:p-8 min-h-[320px] max-h-[70vh] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeItem.id}
                    src={activeItem.src}
                    alt={activeItem.title[lang]}
                    referrerPolicy="no-referrer"
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="max-h-[60vh] w-auto object-contain"
                  />
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-white/70">
                <span>{activeItem.sourceNote}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
                    }
                    aria-label={t.gallery.prevImage}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10"
                  >
                    {lang === 'ar' ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" />
                    )}
                  </button>
                  <span className="tabular-nums font-semibold px-1">
                    {activeIndex + 1} / {GALLERY_ITEMS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length)}
                    aria-label={t.gallery.nextImage}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10"
                  >
                    {lang === 'ar' ? (
                      <ChevronLeft className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
