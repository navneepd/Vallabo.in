import React from 'react';
import { SHOP_INFO } from '../data/vallabo';
import type { PageRoute } from '../hooks/useRoute';

export interface HeroProps {
  onNavigate?: (page: PageRoute, hashAnchor?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const handleMenuClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate('menu');
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="border-b border-royal/15 bg-cream py-2 dark:border-royal-200/20 dark:bg-[#0C1326] sm:py-3.5"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="min-w-0 text-left">
          <h1
            id="hero-heading"
            className="font-display text-xl font-bold leading-tight tracking-tight text-royal dark:text-[#FAF6EE] sm:text-3xl"
          >
            {SHOP_INFO.name}
          </h1>
          <p className="text-xs text-royal-900/80 dark:text-[#FAF6EE]/80 sm:text-sm">
            {SHOP_INFO.city}
          </p>
        </div>

        <a
          href="#/menu"
          onClick={handleMenuClick}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-royal/30 bg-white px-3.5 text-sm font-semibold text-royal transition-colors hover:border-royal hover:bg-royal-50 active:scale-[0.98] dark:border-royal-200/30 dark:bg-[#141E38] dark:text-[#FAF6EE] dark:hover:border-royal-200"
        >
          Menu (24)
        </a>
      </div>
    </section>
  );
};
