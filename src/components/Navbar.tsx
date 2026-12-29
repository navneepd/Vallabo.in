import React, { useState } from 'react';
import { ExternalLink, Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { SHOP_INFO } from '../data/vallabo';
import type { PageRoute } from '../hooks/useRoute';
import { VallaboLogo } from './VallaboLogo';

export interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_LINKS: { page: PageRoute; label: string; href: string }[] = [
  { page: 'home', label: 'Home', href: '#/' },
  { page: 'menu', label: 'Menu', href: '#/menu' },
  { page: 'about', label: 'About', href: '#/about' },
  { page: 'locations', label: 'Locations', href: '#/locations' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  theme,
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mobileExternalLinks = [
    { label: 'Zomato', href: SHOP_INFO.links.zomato.href },
    { label: 'Instagram', href: SHOP_INFO.links.instagram.href },
    { label: 'Facebook', href: SHOP_INFO.links.facebook.href },
    { label: 'Rajgarh Map', href: SHOP_INFO.links.map.href },
  ];

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    page: PageRoute
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-royal/15 bg-cream dark:border-royal-200/20 dark:bg-[#0C1326]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <a
          href="#/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="inline-flex min-h-[44px] min-w-0 items-center rounded-lg focus-visible:outline-none"
          aria-label={`${SHOP_INFO.name} home`}
        >
          <VallaboLogo compact className="sm:hidden" />
          <VallaboLogo className="hidden sm:inline-flex" />
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-2 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = currentPage === link.page;
            return (
              <a
                key={link.page}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.page)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-royal text-[#FAF6EE] dark:bg-royal-500 dark:text-white'
                    : 'text-royal-900 hover:bg-royal/10 hover:text-royal dark:text-[#FAF6EE] dark:hover:bg-[#141E38]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-royal/20 bg-white text-royal transition-colors hover:border-royal hover:bg-royal-50 active:scale-[0.98] dark:border-royal-200/25 dark:bg-[#141E38] dark:text-[#FAF6EE] dark:hover:border-royal-200"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-royal bg-royal px-3 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-royal-700 active:scale-[0.98] dark:border-royal-200/40 dark:bg-royal-500 dark:text-white"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span
              aria-hidden="true"
              className="inline-flex min-w-[1.5rem] items-center justify-center rounded-lg bg-[#FAF6EE] px-1.5 py-0.5 text-xs font-bold leading-none text-royal dark:bg-[#0C1326] dark:text-[#FAF6EE]"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-royal/20 bg-white text-royal transition-colors hover:border-royal active:scale-[0.98] dark:border-royal-200/25 dark:bg-[#141E38] dark:text-[#FAF6EE] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-royal/15 bg-cream px-4 py-3 dark:border-royal-200/20 dark:bg-[#0C1326] md:hidden"
        >
          <ul className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => {
              const isActive = currentPage === link.page;
              return (
                <li key={link.page}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.page)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'border-royal bg-royal text-[#FAF6EE] dark:border-royal-200/40 dark:bg-royal-500 dark:text-white'
                        : 'border-royal/20 bg-white text-royal-900 hover:border-royal dark:border-royal-200/25 dark:bg-[#141E38] dark:text-[#FAF6EE]'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 border-t border-royal/15 pt-3 dark:border-royal-200/20">
            <ul className="grid grid-cols-2 gap-2">
              {mobileExternalLinks.map((ext) => (
                <li key={ext.label}>
                  <a
                    href={ext.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-royal/15 bg-white px-3 text-xs font-semibold text-royal-900 transition-colors hover:border-royal dark:border-royal-200/20 dark:bg-[#141E38] dark:text-[#FAF6EE]"
                  >
                    <span>{ext.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </header>
  );
};
