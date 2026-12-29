import { useCallback, useMemo, useState } from 'react';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { CupBuilder } from './components/CupBuilder';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { StorySection } from './components/StorySection';
import { VisitSection } from './components/VisitSection';
import type { Flavour } from './data/vallabo';
import { useRoute } from './hooks/useRoute';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { page, navigate } = useRoute();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleAddToCart = useCallback((flavour: Flavour) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.flavour.id === flavour.id);
      if (existing) {
        return prev.map((item) =>
          item.flavour.id === flavour.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { flavour, quantity: 1 }];
    });
  }, []);

  const handleAddCupToCart = useCallback((flavours: Flavour[]) => {
    if (flavours.length === 0) return;
    setCartItems((prev) => {
      const next = [...prev];
      for (const flavour of flavours) {
        const index = next.findIndex((item) => item.flavour.id === flavour.id);
        if (index >= 0) {
          next[index] = {
            ...next[index],
            quantity: next[index].quantity + 1,
          };
        } else {
          next.push({ flavour, quantity: 1 });
        }
      }
      return next;
    });
    setIsCartOpen(true);
  }, []);

  const handleUpdateQuantity = useCallback((id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.flavour.id === id
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.flavour.id !== id));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <div className="flex min-h-screen flex-col bg-cream text-royal dark:bg-[#0C1326] dark:text-[#FAF6EE]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-royal focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Skip to main content
      </a>

      <Navbar
        currentPage={page}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main id="main-content" className="flex-1">
        {page === 'home' && (
          <>
            <Hero onNavigate={navigate} />
            <CupBuilder
              onAddCupToCart={handleAddCupToCart}
              cartCount={cartCount}
              onOpenCart={() => setIsCartOpen(true)}
            />
          </>
        )}
        {page === 'menu' && <MenuSection onAddToCart={handleAddToCart} />}
        {page === 'about' && (
          <>
            <StorySection />
            <GallerySection />
          </>
        )}
        {page === 'locations' && <VisitSection />}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
