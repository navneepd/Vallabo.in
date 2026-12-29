import { useCallback, useEffect, useState } from 'react';

export type PageRoute = 'home' | 'menu' | 'about' | 'locations';

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'Vallabo Ice Cream | Guwahati',
  menu: 'Menu | Vallabo Ice Cream',
  about: 'About | Vallabo Ice Cream',
  locations: 'Locations | Vallabo Ice Cream',
};

const PAGE_HASHES: Record<PageRoute, string> = {
  home: '#/',
  menu: '#/menu',
  about: '#/about',
  locations: '#/locations',
};

function parseHashRoute(hash: string): PageRoute {
  const normalized = hash.replace(/^#/, '').toLowerCase();
  if (normalized === '/menu' || normalized === 'menu') return 'menu';
  if (normalized === '/about' || normalized === 'about') return 'about';
  if (normalized === '/locations' || normalized === 'locations') return 'locations';
  return 'home';
}

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

export function useRoute() {
  const [page, setPage] = useState<PageRoute>(() => {
    if (typeof window === 'undefined') return 'home';
    return parseHashRoute(window.location.hash);
  });

  useEffect(() => {
    document.title = PAGE_TITLES[page];
  }, [page]);

  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = window.location.hash;
      const nextPage = parseHashRoute(rawHash);
      setPage(nextPage);

      if (rawHash === '#cup-builder') {
        requestAnimationFrame(() => {
          const target = document.getElementById('cup-builder');
          target?.scrollIntoView({ behavior: getScrollBehavior() });
        });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((nextPage: PageRoute, hashAnchor?: string) => {
    const behavior = getScrollBehavior();

    if (hashAnchor && nextPage === 'home') {
      const cleanId = hashAnchor.replace(/^#/, '');
      const targetHash = `#${cleanId}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      setPage('home');
      requestAnimationFrame(() => {
        const el = document.getElementById(cleanId);
        if (el) {
          el.scrollIntoView({ behavior });
        } else {
          window.scrollTo({ top: 0, behavior });
        }
      });
      return;
    }

    const targetHash = PAGE_HASHES[nextPage];
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior });
  }, []);

  return { page, navigate };
}
