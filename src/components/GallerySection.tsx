import React from 'react';
import { GALLERY_ITEMS } from '../data/vallabo';
import { LazyImage } from './LazyImage';

export const GallerySection: React.FC = () => {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-cream py-10 dark:bg-[#0C1326] sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-left">
          <h2
            id="gallery-heading"
            className="font-display text-2xl font-bold text-royal dark:text-[#FAF6EE] sm:text-3xl"
          >
            Parlour Gallery
          </h2>
          <p className="mt-2 text-sm text-royal-900/80 dark:text-[#FAF6EE]/80">
            Preview placeholders — real parlour photos will replace these tiles.
          </p>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden rounded-2xl border border-royal/20 bg-white text-left dark:border-royal-200/20 dark:bg-[#141E38]"
            >
              <LazyImage
                src={item.imageUrl}
                alt={`${item.title} — ${item.caption}`}
                aspectRatio="4 / 3"
                placeholderColor={item.accentColor}
              />
              <figcaption className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-royal dark:text-[#FAF6EE]">
                    {item.title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-3 w-3 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: item.accentColor }}
                  />
                </div>
                <p className="mt-1 text-sm leading-relaxed text-royal-900/80 dark:text-[#FAF6EE]/80">
                  {item.caption}
                </p>
                <p className="mt-2 text-xs font-medium text-royal/75 dark:text-royal-200/80">
                  {item.placeholderNote}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
