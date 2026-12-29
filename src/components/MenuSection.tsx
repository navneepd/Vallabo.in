import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  FLAVOURS,
  Flavour,
  FlavourCategory,
  MENU_PRICING_NOTE,
  formatPrice,
} from '../data/vallabo';

export type PriceSortOrder = 'default' | 'price-asc' | 'price-desc';
export type CategoryTab = 'All' | 'Classic' | 'Fruit' | 'Chocolate' | 'Specials';

const CATEGORY_TABS: {
  id: CategoryTab;
  label: string;
  category?: FlavourCategory;
}[] = [
  { id: 'All', label: 'All' },
  { id: 'Classic', label: 'Classic', category: 'Classic' },
  { id: 'Fruit', label: 'Fruit', category: 'Fruit & Fresh' },
  { id: 'Chocolate', label: 'Chocolate', category: 'Chocolate & Nut' },
  { id: 'Specials', label: 'Specials', category: 'Regional & Special' },
];

export interface MenuSectionProps {
  onAddToCart: (flavour: Flavour) => void;
}

function compareByPrice(
  a: Flavour,
  b: Flavour,
  direction: 'asc' | 'desc'
): number {
  const aHasPrice = typeof a.price === 'number';
  const bHasPrice = typeof b.price === 'number';

  if (aHasPrice && bHasPrice) {
    return direction === 'asc'
      ? (a.price as number) - (b.price as number)
      : (b.price as number) - (a.price as number);
  }
  if (aHasPrice) return -1;
  if (bHasPrice) return 1;
  return 0;
}

export const MenuSection: React.FC<MenuSectionProps> = ({ onAddToCart }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<CategoryTab>('All');
  const [sortOrder, setSortOrder] = useState<PriceSortOrder>('default');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const tabCounts = useMemo(() => {
    const counts: Record<CategoryTab, number> = {
      All: FLAVOURS.length,
      Classic: 0,
      Fruit: 0,
      Chocolate: 0,
      Specials: 0,
    };
    for (const flavour of FLAVOURS) {
      if (flavour.category === 'Classic') counts.Classic += 1;
      else if (flavour.category === 'Fruit & Fresh') counts.Fruit += 1;
      else if (flavour.category === 'Chocolate & Nut') counts.Chocolate += 1;
      else if (flavour.category === 'Regional & Special') counts.Specials += 1;
    }
    return counts;
  }, []);

  const activeCategory = useMemo(
    () => CATEGORY_TABS.find((t) => t.id === selectedTab)?.category,
    [selectedTab]
  );

  const filteredAndSortedFlavours = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = FLAVOURS.filter((flavour) => {
      if (activeCategory && flavour.category !== activeCategory) {
        return false;
      }
      if (!query) return true;
      return (
        flavour.name.toLowerCase().includes(query) ||
        flavour.description.toLowerCase().includes(query) ||
        flavour.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });

    if (sortOrder === 'price-asc') {
      return [...filtered].sort((a, b) => compareByPrice(a, b, 'asc'));
    }
    if (sortOrder === 'price-desc') {
      return [...filtered].sort((a, b) => compareByPrice(a, b, 'desc'));
    }
    return filtered;
  }, [searchQuery, activeCategory, sortOrder]);

  const handleAdd = (flavour: Flavour) => {
    onAddToCart(flavour);
    setRecentlyAddedId(flavour.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === flavour.id ? null : current));
    }, 1200);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTab('All');
    setSortOrder('default');
  };

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="pt-6 pb-16 sm:pt-10 sm:pb-20"
    >
      {/* Left-aligned Page Header */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-4">
        <h1
          id="menu-heading"
          className="font-display text-3xl sm:text-4xl font-bold text-royal dark:text-cream text-left"
        >
          Our Menu
        </h1>
        <p className="mt-2 text-sm text-royal-900/75 dark:text-cream-200/80 text-left max-w-2xl">
          {MENU_PRICING_NOTE}
        </p>
      </div>

      {/* Sticky Search & Categories Bar */}
      <div className="sticky top-[57px] z-20 bg-[#FAF6EE] dark:bg-[#0C1326] border-y border-royal/15 dark:border-royal-200/15 py-3">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-2.5">
          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="menu-search" className="sr-only">
                Search flavours by name, description, or tags
              </label>
              <Search
                className="w-4 h-4 text-royal/60 dark:text-cream-200/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search flavours..."
                className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-lg border border-royal/20 dark:border-royal-200/25 bg-white dark:bg-[#141E38] text-sm text-royal-900 dark:text-cream placeholder:text-royal-900/45 dark:placeholder:text-cream-200/45 focus:border-royal dark:focus:border-royal-200 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear flavour search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-royal/70 hover:text-royal dark:text-cream-200/70 dark:hover:text-cream"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="relative sm:w-56 shrink-0">
              <label htmlFor="menu-sort" className="sr-only">
                Sort flavours by price
              </label>
              <SlidersHorizontal
                className="w-4 h-4 text-royal/70 dark:text-cream-200/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="menu-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as PriceSortOrder)}
                aria-label="Sort flavours by price"
                className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg border border-royal/20 dark:border-royal-200/25 bg-white dark:bg-[#141E38] text-sm font-medium text-royal-900 dark:text-cream focus:border-royal dark:focus:border-royal-200 focus:outline-none cursor-pointer"
              >
                <option value="default">Sort: Default</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Customer Category Buttons */}
          <div
            role="group"
            aria-label="Filter flavours by category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTab(tab.id)}
                  aria-pressed={isActive}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold border transition-colors ${
                    isActive
                      ? 'bg-royal text-cream border-royal dark:bg-royal-500 dark:border-royal-500'
                      : 'bg-white dark:bg-[#141E38] text-royal-900 dark:text-cream border-royal/20 dark:border-royal-200/25 hover:border-royal/45 dark:hover:border-royal-200/50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] font-semibold ${
                      isActive
                        ? 'text-cream/85'
                        : 'text-royal-900/60 dark:text-cream-200/65'
                    }`}
                  >
                    ({tabCounts[tab.id]})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5">
        <p
          className="text-xs sm:text-sm font-medium text-royal-900/70 dark:text-cream-200/75 mb-3"
          aria-live="polite"
        >
          Showing {filteredAndSortedFlavours.length} of {FLAVOURS.length} flavours
        </p>

        {filteredAndSortedFlavours.length === 0 ? (
          <div className="rounded-2xl border border-royal/20 dark:border-royal-200/20 bg-white dark:bg-[#141E38] p-8 text-center">
            <p className="font-display text-xl font-bold text-royal dark:text-cream mb-2">
              No flavours match your filters
            </p>
            <p className="text-sm text-royal-900/75 dark:text-cream-200/75 mb-4">
              Try clearing your search or switching back to All to view all{' '}
              {FLAVOURS.length} flavours.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-royal text-cream font-semibold text-sm hover:bg-royal-700 transition-colors"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <ul className="rounded-2xl border border-royal/15 dark:border-royal-200/20 bg-white dark:bg-[#141E38] divide-y divide-royal/10 dark:divide-royal-200/15 overflow-hidden">
            {filteredAndSortedFlavours.map((flavour) => {
              const isAdded = recentlyAddedId === flavour.id;
              const hasFlecks = flavour.scoopVisual.fleckType !== 'none';
              return (
                <li
                  key={flavour.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0"
                >
                  {/* Left: Swatch + Name + Description + Category */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className="w-11 h-11 rounded-lg border border-royal/20 dark:border-white/20 shrink-0 relative overflow-hidden"
                      style={{
                        backgroundColor: flavour.color,
                        backgroundImage: hasFlecks
                          ? `radial-gradient(${flavour.scoopVisual.fleckColor} 1.75px, transparent 1.75px)`
                          : undefined,
                        backgroundSize: hasFlecks ? '9px 9px' : undefined,
                      }}
                    />

                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-base sm:text-lg font-bold text-royal-900 dark:text-cream leading-snug break-words">
                        {flavour.name}
                      </h2>
                      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-royal/75 dark:text-royal-200">
                        {flavour.category}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-royal-900/75 dark:text-cream-200/80 leading-relaxed break-words">
                        {flavour.description}
                      </p>
                    </div>
                  </div>

                  {/* Right: Price + Add Button */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-14 sm:pl-0">
                    <span className="font-display text-sm sm:text-base font-bold text-royal dark:text-royal-200">
                      {formatPrice(flavour.price)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAdd(flavour)}
                      aria-label={`Add ${flavour.name} to cart`}
                      className={`min-h-[44px] min-w-[88px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-royal text-cream hover:bg-royal-700 dark:bg-royal-500 dark:hover:bg-royal-600'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};

export default MenuSection;
