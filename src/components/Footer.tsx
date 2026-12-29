import React from 'react';
import { ExternalLink } from 'lucide-react';
import { MENU_PRICING_NOTE, SHOP_INFO } from '../data/vallabo';
import type { PageRoute } from '../hooks/useRoute';
import { VallaboLogo } from './VallaboLogo';

export interface FooterProps {
  onNavigate?: (page: PageRoute) => void;
}

const PAGE_LINKS: { page: PageRoute; label: string; href: string }[] = [
  { page: 'home', label: 'Home', href: '#/' },
  { page: 'menu', label: 'Menu', href: '#/menu' },
  { page: 'about', label: 'About', href: '#/about' },
  { page: 'locations', label: 'Locations', href: '#/locations' },
];

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const externalLinks = [
    { label: SHOP_INFO.links.zomato.label, href: SHOP_INFO.links.zomato.href },
    { label: SHOP_INFO.links.instagram.label, href: SHOP_INFO.links.instagram.href },
    { label: SHOP_INFO.links.facebook.label, href: SHOP_INFO.links.facebook.href },
    { label: 'Rajgarh Map', href: SHOP_INFO.links.map.href },
  ];

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    page: PageRoute
  ) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(page);
  };

  return (
    <footer className="border-t border-royal/20 bg-royal text-[#FAF6EE] dark:border-royal-200/20 dark:bg-[#0C1326]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="text-left md:col-span-5">
            <VallaboLogo inverted />
            <p className="mt-3 text-sm leading-relaxed text-[#FAF6EE]/85">
              {SHOP_INFO.tagline}
            </p>
            <p className="mt-2 text-xs text-[#FAF6EE]/75">
              {SHOP_INFO.addressLine1}, {SHOP_INFO.addressLine2}
            </p>
          </div>

          <div className="text-left md:col-span-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#FAF6EE]/80">
              Pages
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              {PAGE_LINKS.map((link) => (
                <li key={link.page}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.page)}
                    className="inline-flex min-h-[44px] items-center rounded-lg px-2 -mx-2 text-[#FAF6EE]/90 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-left md:col-span-4">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#FAF6EE]/80">
              Connect &amp; Order
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              {externalLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 -mx-2 text-[#FAF6EE]/90 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-[#FAF6EE]/20 pt-6 text-left text-xs leading-relaxed text-[#FAF6EE]/80 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p>{MENU_PRICING_NOTE}</p>
          <p className="mt-2 shrink-0 sm:mt-0">
            &copy; {new Date().getFullYear()} {SHOP_INFO.name} &middot; {SHOP_INFO.city}
          </p>
        </div>
      </div>
    </footer>
  );
};
