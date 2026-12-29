import React, { useEffect, useMemo, useRef } from 'react';
import {
  ExternalLink,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  Flavour,
  MENU_PRICING_NOTE,
  SHOP_INFO,
  formatPrice,
} from '../data/vallabo';

export interface CartItem {
  flavour: Flavour;
  quantity: number;
}

export interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.flavour.price ?? 0) * item.quantity,
        0
      ),
    [items]
  );

  const unpricedItemNames = useMemo(
    () =>
      items
        .filter((item) => item.flavour.price == null)
        .map((item) => item.flavour.name),
    [items]
  );

  const hasUnpricedItems = unpricedItemNames.length > 0;

  // Focus management, Escape to close, focus trap, and body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#0C1326]/60 transition-opacity"
      />

      {/* Slide-over panel */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF6EE] dark:bg-[#0C1326] text-royal-900 dark:text-cream border-l border-royal/20 dark:border-royal-200/20"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-royal/15 dark:border-royal-200/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag
              className="w-5 h-5 text-royal dark:text-royal-200 shrink-0"
              aria-hidden="true"
            />
            <h2
              id="cart-drawer-title"
              className="font-display text-xl sm:text-2xl font-bold text-royal dark:text-cream truncate"
            >
              Your Scoop Cart ({totalItems})
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-royal/20 dark:border-royal-200/25 bg-white dark:bg-[#141E38] text-royal dark:text-cream hover:bg-royal/10 dark:hover:bg-royal-500/20 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Preview / Demo cart notice */}
        <div
          role="note"
          className="mx-4 sm:mx-6 mt-4 flex items-start gap-2.5 rounded-2xl border border-royal/20 dark:border-royal-200/20 bg-white dark:bg-[#141E38] px-3.5 py-3 text-xs sm:text-sm text-royal-900 dark:text-cream-200"
        >
          <Info
            className="w-4 h-4 mt-0.5 shrink-0 text-royal dark:text-royal-200"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-royal dark:text-royal-200">
              Preview Cart — Online ordering is not enabled yet
            </p>
            <p className="mt-0.5 text-xs text-royal-900/80 dark:text-cream-200/80">
              Use this demo cart to plan your scoops. {MENU_PRICING_NOTE}
            </p>
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-14 h-14 rounded-2xl bg-royal/10 dark:bg-royal-500/20 flex items-center justify-center mb-4">
                <ShoppingBag
                  className="w-7 h-7 text-royal dark:text-royal-200"
                  aria-hidden="true"
                />
              </div>
              <p className="font-display text-xl font-bold text-royal dark:text-cream mb-1">
                Your cart is empty
              </p>
              <p className="text-sm text-royal-900/75 dark:text-cream-200/75 mb-5 max-w-xs">
                Add scoops from the flavour menu or build a custom cup to preview your order here.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] px-5 py-2.5 rounded-lg bg-royal text-cream font-bold text-sm hover:bg-royal-700 transition-colors"
              >
                Browse Flavours
              </button>
            </div>
          ) : (
            <ul className="space-y-3" aria-label="Cart items">
              {items.map(({ flavour, quantity }) => (
                <li
                  key={flavour.id}
                  className="rounded-2xl border border-royal/15 dark:border-royal-200/20 bg-white dark:bg-[#141E38] p-3.5 sm:p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-full border border-royal/25 dark:border-white/25 shrink-0 mt-1"
                        style={{ backgroundColor: flavour.color }}
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-royal-900 dark:text-cream leading-snug break-words">
                          {flavour.name}
                        </h3>
                        <p className="text-xs text-royal-900/70 dark:text-cream-200/75">
                          {flavour.price != null
                            ? `${formatPrice(flavour.price)} each`
                            : 'Price on request'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(flavour.id)}
                      aria-label={`Remove ${flavour.name} from cart`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-royal-900/65 hover:text-red-600 hover:bg-red-50 dark:text-cream-200/65 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 mt-2 pt-2.5 border-t border-royal/10 dark:border-royal-200/15">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-royal/20 dark:border-royal-200/25 bg-[#FAF6EE] dark:bg-[#0C1326] p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(flavour.id, -1)}
                        aria-label={`Decrease quantity of ${flavour.name}`}
                        className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center text-royal dark:text-cream hover:bg-royal/10 dark:hover:bg-royal-500/25 transition-colors"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span
                        className="min-w-[2rem] text-center text-sm font-bold text-royal-900 dark:text-cream"
                        aria-label={`Quantity: ${quantity}`}
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(flavour.id, 1)}
                        aria-label={`Increase quantity of ${flavour.name}`}
                        className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center text-royal dark:text-cream hover:bg-royal/10 dark:hover:bg-royal-500/25 transition-colors"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <span className="font-display text-sm sm:text-base font-bold text-royal dark:text-royal-200">
                      {flavour.price != null
                        ? formatPrice(flavour.price * quantity)
                        : 'Price on request'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-royal/15 dark:border-royal-200/20 bg-white dark:bg-[#141E38] px-4 sm:px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-sm font-semibold text-royal-900/80 dark:text-cream-200">
                  {hasUnpricedItems ? 'Listed total' : 'Total'} ({totalItems}{' '}
                  {totalItems === 1 ? 'item' : 'items'})
                </span>
                {hasUnpricedItems && (
                  <p className="mt-0.5 text-xs text-royal-900/70 dark:text-cream-200/75 break-words">
                    Price on request: {unpricedItemNames.join(', ')}
                  </p>
                )}
              </div>
              <span className="font-display text-2xl font-bold text-royal dark:text-cream shrink-0">
                ₹{totalPrice}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[44px] min-w-[44px] flex-1 px-4 py-2.5 rounded-lg border border-royal/25 dark:border-royal-200/30 text-sm font-bold text-royal dark:text-cream hover:bg-royal/10 dark:hover:bg-royal-500/20 transition-colors"
              >
                Clear cart
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] flex-1 px-4 py-2.5 rounded-lg border border-royal text-royal dark:border-royal-200 dark:text-cream text-sm font-bold hover:bg-royal/10 dark:hover:bg-royal-500/20 transition-colors"
              >
                Keep browsing
              </button>
            </div>

            <a
              href={SHOP_INFO.links.zomato.href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-royal text-cream text-sm font-bold hover:bg-royal-700 dark:bg-royal-500 dark:hover:bg-royal-600 transition-colors"
            >
              <span>Order Chandmari Delivery on Zomato</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
