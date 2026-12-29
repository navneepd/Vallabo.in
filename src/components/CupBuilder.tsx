import React, {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Box,
  Layers,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FLAVOURS,
  formatPrice,
  type Flavour,
  type FlavourCategory,
} from '../data/vallabo';

const CupScene3D = lazy(() => import('./CupScene3D'));

export interface CupBuilderProps {
  /** Optional callback to add the custom 1–3 scoop cup to the cart */
  onAddCupToCart?: (flavours: Flavour[]) => void;
  /** Optional live cart item count for the sticky bottom bar */
  cartCount?: number;
  /** Optional callback to open the cart drawer from the sticky bottom bar */
  onOpenCart?: () => void;
}

interface CupScoop {
  instanceId: number;
  flavour: Flavour;
}

const MAX_SCOOPS = 3;

const CATEGORY_TABS: Array<{ category: FlavourCategory; label: string }> = [
  { category: 'Classic', label: 'Classic' },
  { category: 'Fruit & Fresh', label: 'Fruit' },
  { category: 'Chocolate & Nut', label: 'Chocolate' },
  { category: 'Regional & Special', label: 'Specials' },
];

/**
 * Tracks the user's `prefers-reduced-motion` OS setting so JS-driven
 * animations and transitions can be simplified alongside CSS rules.
 */
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Detects WebGL support and weak-device heuristics so low-end phones
 * automatically get the fast 2D cup illustration without stutter.
 */
function detectWebGLCapable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) {
    return false;
  }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface SceneErrorBoundaryProps {
  onError: () => void;
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Computes percentage coordinates along a smooth upper semi-circular arc
 * so up to 13 flavour buttons sit cleanly without overlapping at 360px+.
 */
function getWheelPosition(index: number, total: number) {
  const startDeg = -170;
  const endDeg = -10;
  const angleDeg =
    total <= 1 ? -90 : startDeg + (index / (total - 1)) * (endDeg - startDeg);
  const rad = (angleDeg * Math.PI) / 180;

  const cx = 50;
  const cy = 84;
  const rx = 42;
  const ry = 68;

  return {
    leftPercent: cx + rx * Math.cos(rad),
    topPercent: cy + ry * Math.sin(rad),
  };
}

interface CupPriceSummary {
  totalLabel: string;
  priceOnRequestNames: string[];
}

/**
 * Formats the combined price summary for 1–3 scoops, showing "Listed total"
 * plus named price-on-request items when any scoop has `price == null`.
 */
function formatCupPriceSummary(scoops: CupScoop[]): CupPriceSummary {
  if (scoops.length === 0) {
    return { totalLabel: 'Total: ₹0', priceOnRequestNames: [] };
  }

  let pricedSum = 0;
  const priceOnRequestNames: string[] = [];

  for (const scoop of scoops) {
    if (typeof scoop.flavour.price === 'number') {
      pricedSum += scoop.flavour.price;
    } else if (!priceOnRequestNames.includes(scoop.flavour.name)) {
      priceOnRequestNames.push(scoop.flavour.name);
    }
  }

  if (priceOnRequestNames.length === 0) {
    return {
      totalLabel: `Total: ${formatPrice(pricedSum)}`,
      priceOnRequestNames: [],
    };
  }

  return {
    totalLabel: `Listed total: ₹${pricedSum}`,
    priceOnRequestNames,
  };
}

interface Cup2DFallbackProps {
  scoops: CupScoop[];
  prefersReducedMotion: boolean;
  loadingLabel?: string;
}

const Cup2DFallback: React.FC<Cup2DFallbackProps> = ({
  scoops,
  prefersReducedMotion,
  loadingLabel,
}) => {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-end pb-2 pointer-events-none">
      {loadingLabel && (
        <span className="absolute top-2 rounded-lg border border-royal/20 bg-white px-2.5 py-1 text-xs font-medium text-royal dark:border-royal-200/25 dark:bg-[#141E38] dark:text-[#FAF6EE]">
          {loadingLabel}
        </span>
      )}

      {/* Stacked 2D Scoops (rendered bottom-to-top) */}
      <div
        aria-hidden="true"
        className="relative flex flex-col-reverse items-center -mb-3 z-10"
      >
        {scoops.map((scoop, idx) => (
          <div
            key={scoop.instanceId}
            style={{
              backgroundColor: scoop.flavour.color,
              zIndex: idx + 1,
            }}
            className={`relative -mt-4 sm:-mt-5 h-14 w-24 sm:h-16 sm:w-28 md:h-[72px] md:w-32 rounded-t-full rounded-b-lg border-2 border-royal dark:border-[#FAF6EE]/90 ${
              prefersReducedMotion ? '' : 'animate-scoop-drop'
            }`}
          >
            <span className="absolute left-3 top-2.5 h-2.5 w-5 rounded-full bg-white/40" />
            {scoop.flavour.scoopVisual.fleckType !== 'none' && (
              <>
                <span
                  className="absolute right-4 top-3.5 h-2 w-2 rounded-full opacity-80"
                  style={{ backgroundColor: scoop.flavour.scoopVisual.fleckColor }}
                />
                <span
                  className="absolute left-6 bottom-3 h-2 w-2 rounded-full opacity-80"
                  style={{
                    backgroundColor:
                      scoop.flavour.scoopVisual.fleckColor2 ||
                      scoop.flavour.scoopVisual.fleckColor,
                  }}
                />
              </>
            )}
          </div>
        ))}
      </div>

      {/* Vallabo Paper Cup */}
      <div className="relative z-20 flex flex-col items-center">
        <div className="h-4 w-32 sm:w-36 md:w-40 rounded-lg border-2 border-royal bg-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#141E38]" />
        <div className="-mt-1 flex h-24 w-28 sm:h-28 sm:w-32 md:h-32 md:w-36 flex-col items-center justify-center rounded-b-2xl border-2 border-t-0 border-royal bg-[#1738B8] text-[#FAF6EE] dark:border-[#FAF6EE]">
          <span className="font-display text-sm sm:text-base font-bold tracking-wide">
            VALLABO
          </span>
          <span className="text-[10px] sm:text-xs uppercase tracking-widest opacity-85">
            Guwahati
          </span>
        </div>
      </div>
    </div>
  );
};

export const CupBuilder: React.FC<CupBuilderProps> = ({
  onAddCupToCart,
  cartCount = 0,
  onOpenCart,
}) => {
  const [scoops, setScoops] = useState<CupScoop[]>([]);
  const [activeCategory, setActiveCategory] =
    useState<FlavourCategory>('Classic');
  const [selectedFlavour, setSelectedFlavour] = useState<Flavour>(
    () => FLAVOURS.find((f) => f.category === 'Classic') ?? FLAVOURS[0]
  );
  const [limitFeedback, setLimitFeedback] = useState<string | null>(null);
  const [addedToCartNotice, setAddedToCartNotice] = useState(false);

  const [webglCapable] = useState<boolean>(() => detectWebGLCapable());
  const [sceneErrored, setSceneErrored] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    detectWebGLCapable() ? '3d' : '2d'
  );

  const nextIdRef = useRef(1);
  const wheelButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  const displayedFlavours = useMemo(
    () => FLAVOURS.filter((f) => f.category === activeCategory),
    [activeCategory]
  );

  const canRender3D = webglCapable && !sceneErrored;
  const show3D = viewMode === '3d' && canRender3D;

  const priceSummary = useMemo(() => formatCupPriceSummary(scoops), [scoops]);

  const flavourCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const scoop of scoops) {
      counts.set(scoop.flavour.id, (counts.get(scoop.flavour.id) ?? 0) + 1);
    }
    return counts;
  }, [scoops]);

  const accentColor =
    scoops[scoops.length - 1]?.flavour.color ?? selectedFlavour.color;

  const addFlavourToCup = (flavour: Flavour) => {
    setSelectedFlavour(flavour);
    setAddedToCartNotice(false);

    if (scoops.length >= MAX_SCOOPS) {
      setLimitFeedback(
        `Cup is full (${MAX_SCOOPS} scoops max). Remove a slot or Clear to swap.`
      );
      return;
    }

    setLimitFeedback(null);
    const instanceId = nextIdRef.current++;
    setScoops((prev) => [...prev, { instanceId, flavour }]);
  };

  const handleRemoveScoop = (instanceId: number) => {
    setLimitFeedback(null);
    setAddedToCartNotice(false);
    setScoops((prev) => prev.filter((s) => s.instanceId !== instanceId));
  };

  const handleClear = () => {
    setScoops([]);
    setLimitFeedback(null);
    setAddedToCartNotice(false);
  };

  const handleSurpriseMe = () => {
    const count = Math.floor(Math.random() * MAX_SCOOPS) + 1;
    const pool = [...FLAVOURS];
    const picked: CupScoop[] = [];

    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const [chosen] = pool.splice(idx, 1);
      picked.push({
        instanceId: nextIdRef.current++,
        flavour: chosen,
      });
    }

    setScoops(picked);
    const lastPicked = picked[picked.length - 1]?.flavour;
    if (lastPicked) {
      setSelectedFlavour(lastPicked);
      setActiveCategory(lastPicked.category);
    }
    setLimitFeedback(null);
    setAddedToCartNotice(false);
  };

  const handleAddCup = () => {
    if (!onAddCupToCart || scoops.length === 0) return;
    onAddCupToCart(scoops.map((s) => s.flavour));
    setAddedToCartNotice(true);
  };

  const handleSwitchCategory = (category: FlavourCategory) => {
    setActiveCategory(category);
    const list = FLAVOURS.filter((f) => f.category === category);
    if (list.length > 0 && !list.some((f) => f.id === selectedFlavour.id)) {
      setSelectedFlavour(list[0]);
    }
  };

  const handleWheelKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const len = displayedFlavours.length;
    if (len === 0) return;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % len;
      wheelButtonRefs.current[nextIndex]?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = (index - 1 + len) % len;
      wheelButtonRefs.current[prevIndex]?.focus();
    }
  };

  const handleToggleView = () => {
    if (!canRender3D) return;
    setViewMode((prev) => (prev === '3d' ? '2d' : '3d'));
  };

  return (
    <section
      id="cup-builder"
      aria-labelledby="cup-builder-heading"
      className="py-2 sm:py-4 pb-6 sm:pb-8 px-3 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* Compact Left-Aligned Section Heading */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5 sm:mb-3">
          <h2
            id="cup-builder-heading"
            className="font-display text-xl sm:text-3xl font-bold text-[#1738B8] dark:text-[#FAF6EE]"
          >
            Build your cup
          </h2>
          <p className="text-xs sm:text-sm font-medium text-[#1738B8]/75 dark:text-[#FAF6EE]/75">
            Up to {MAX_SCOOPS} scoops · {FLAVOURS.length} flavours
          </p>
        </div>

        {/* Main Builder Panel (solid opaque surface, single solid flavour accent bar) */}
        <div className="rounded-2xl border border-[#1738B8]/20 bg-white dark:border-royal-200/20 dark:bg-[#141E38]">
          {/* Solid 4px accent strip from active flavour */}
          <div
            aria-hidden="true"
            className="h-1 w-full rounded-t-2xl"
            style={{ backgroundColor: accentColor }}
          />

          <div className="p-2.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-5 items-start">
            {/* LEFT / MAIN COLUMN: Flavour Wheel + 3D/2D Cup Stage */}
            <div className="lg:col-span-7 flex flex-col gap-2 sm:gap-3">
              {/* Customer Category Tabs + 3D/2D Toggle */}
              <div className="flex items-center justify-between gap-1.5">
                <div
                  role="tablist"
                  aria-label="Flavour category"
                  className="inline-flex flex-wrap rounded-lg border border-[#1738B8]/20 bg-[#FAF6EE] p-0.5 sm:p-1 dark:border-royal-200/20 dark:bg-[#0C1326]"
                >
                  {CATEGORY_TABS.map((tab) => {
                    const isActive = activeCategory === tab.category;
                    return (
                      <button
                        key={tab.category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSwitchCategory(tab.category)}
                        className={`min-h-[44px] rounded-lg px-2 sm:px-3 py-1.5 text-[11px] sm:text-sm font-semibold active:scale-[0.98] ${
                          isActive
                            ? 'bg-[#1738B8] text-[#FAF6EE]'
                            : 'text-[#1738B8] hover:bg-[#1738B8]/10 dark:text-[#FAF6EE]/80 dark:hover:bg-white/10'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleToggleView}
                  disabled={!canRender3D}
                  aria-pressed={show3D}
                  aria-label={
                    canRender3D
                      ? `Switch to ${show3D ? '2D' : '3D'} cup view`
                      : '2D view active (3D unavailable on this device)'
                  }
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-lg border border-[#1738B8]/25 bg-[#FAF6EE] px-2.5 py-2 text-xs font-bold text-[#1738B8] hover:bg-[#1738B8]/10 active:scale-[0.98] disabled:cursor-default disabled:opacity-70 dark:border-royal-200/25 dark:bg-[#0C1326] dark:text-[#FAF6EE]"
                >
                  {show3D ? (
                    <>
                      <Box className="h-4 w-4" aria-hidden="true" />
                      <span>3D</span>
                    </>
                  ) : (
                    <>
                      <Layers className="h-4 w-4" aria-hidden="true" />
                      <span>2D</span>
                    </>
                  )}
                </button>
              </div>

              {/* Curved Flavour Wheel + Central 3D/2D Cup Stage */}
              <div className="relative mx-auto w-full max-w-xl h-[320px] sm:h-[400px] md:h-[440px] rounded-2xl border border-[#1738B8]/15 bg-[#FAF6EE] dark:border-royal-200/15 dark:bg-[#0C1326] select-none overflow-hidden">
                {/* Decorative curved track behind the flavour buttons */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <path
                    d="M 8.5 72 A 42 68 0 0 1 91.5 72"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.6"
                    strokeDasharray="1.6 1.6"
                    className="text-[#1738B8]/25 dark:text-[#FAF6EE]/20"
                  />
                </svg>

                {/* 44px-tap-target Flavour buttons arranged along the semi-circle */}
                <div
                  role="group"
                  aria-label={`${activeCategory} flavour wheel — choose up to 3 scoops`}
                  className="pointer-events-none absolute inset-0 z-20"
                >
                  {displayedFlavours.map((flavour, index) => {
                    const { leftPercent, topPercent } = getWheelPosition(
                      index,
                      displayedFlavours.length
                    );
                    const count = flavourCounts.get(flavour.id) ?? 0;
                    const isSelected = selectedFlavour.id === flavour.id;

                    return (
                      <button
                        key={flavour.id}
                        ref={(el) => {
                          wheelButtonRefs.current[index] = el;
                        }}
                        type="button"
                        onClick={() => addFlavourToCup(flavour)}
                        onMouseEnter={() => setSelectedFlavour(flavour)}
                        onFocus={() => setSelectedFlavour(flavour)}
                        onKeyDown={(e) => handleWheelKeyDown(e, index)}
                        aria-label={`Add ${flavour.name}, ${formatPrice(
                          flavour.price
                        )}${count > 0 ? `, ${count} in cup` : ''}`}
                        aria-pressed={count > 0}
                        style={{
                          left: `${leftPercent}%`,
                          top: `${topPercent}%`,
                        }}
                        className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1738B8]"
                      >
                        <span
                          style={{
                            backgroundColor: flavour.color,
                            color: flavour.textColor,
                          }}
                          className={`relative flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 border-[#1738B8] dark:border-[#FAF6EE] ${
                            isSelected
                              ? 'ring-2 ring-[#1738B8] ring-offset-2 ring-offset-[#FAF6EE] dark:ring-[#FAF6EE] dark:ring-offset-[#0C1326]'
                              : ''
                          }`}
                        >
                          <span className="sr-only">{flavour.name}</span>
                          {count > 0 && (
                            <span
                              aria-hidden="true"
                              className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1738B8] text-[10px] font-bold text-[#FAF6EE]"
                            >
                              {count}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Central Cup Stage (3D lazy-loaded with 2D fallback) */}
                <div className="absolute inset-x-6 sm:inset-x-12 bottom-0 top-14 sm:top-12 z-10">
                  {show3D ? (
                    <SceneErrorBoundary
                      onError={() => {
                        setSceneErrored(true);
                        setViewMode('2d');
                      }}
                      fallback={
                        <Cup2DFallback
                          scoops={scoops}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      }
                    >
                      <Suspense
                        fallback={
                          <Cup2DFallback
                            scoops={scoops}
                            prefersReducedMotion={prefersReducedMotion}
                            loadingLabel="Loading 3D cup…"
                          />
                        }
                      >
                        <CupScene3D
                          scoops={scoops}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      </Suspense>
                    </SceneErrorBoundary>
                  ) : (
                    <Cup2DFallback
                      scoops={scoops}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  )}
                </div>

                {show3D && (
                  <p className="pointer-events-none absolute bottom-2 left-3 z-20 text-[11px] font-medium text-[#1738B8]/70 dark:text-[#FAF6EE]/70">
                    Drag cup to rotate
                  </p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Active Flavour Card + All 3 Scoop Slots + Surprise me / Clear */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Thumb-Reach Active Flavour Card */}
              <div
                className="rounded-2xl border border-[#1738B8]/20 bg-[#FAF6EE] p-2.5 sm:p-4 dark:border-royal-200/20 dark:bg-[#0C1326]"
                style={{ borderLeftWidth: '4px', borderLeftColor: selectedFlavour.color }}
              >
                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-stretch xl:items-center justify-between gap-2 sm:gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#1738B8]/40"
                          style={{ backgroundColor: selectedFlavour.color }}
                        />
                        <h3 className="truncate font-display text-sm sm:text-lg font-bold text-[#1738B8] dark:text-[#FAF6EE]">
                          {selectedFlavour.name}
                        </h3>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#1738B8]/10 px-2 py-0.5 text-xs font-semibold text-[#1738B8] dark:bg-white/10 dark:text-[#FAF6EE]">
                        {formatPrice(selectedFlavour.price)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#1738B8]/80 dark:text-[#FAF6EE]/80 truncate sm:whitespace-normal">
                      {selectedFlavour.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addFlavourToCup(selectedFlavour)}
                    className={`inline-flex min-h-[44px] w-full sm:w-auto lg:w-full xl:w-auto shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold active:scale-[0.98] ${
                      scoops.length === 0
                        ? 'bg-[#1738B8] text-[#FAF6EE] hover:bg-[#122B8F]'
                        : 'border-2 border-[#1738B8] bg-white text-[#1738B8] hover:bg-[#1738B8]/10 dark:border-[#FAF6EE] dark:bg-[#141E38] dark:text-[#FAF6EE] dark:hover:bg-white/10'
                    }`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add scoop</span>
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base sm:text-lg font-bold text-[#1738B8] dark:text-[#FAF6EE]">
                  Your 3 scoop slots
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSurpriseMe}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1738B8]/30 bg-[#FAF6EE] px-3 py-2 text-xs sm:text-sm font-semibold text-[#1738B8] hover:bg-[#1738B8]/10 active:scale-[0.98] dark:border-royal-200/30 dark:bg-[#0C1326] dark:text-[#FAF6EE] dark:hover:bg-white/10"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Surprise me</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={scoops.length === 0}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1738B8]/25 bg-transparent px-3 py-2 text-xs sm:text-sm font-semibold text-[#1738B8] hover:bg-[#1738B8]/10 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:border-royal-200/25 dark:text-[#FAF6EE] dark:hover:bg-white/10"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* 3 Visible Scoop Slots */}
              <div className="flex flex-col gap-2">
                {Array.from({ length: MAX_SCOOPS }).map((_, idx) => {
                  const scoop = scoops[idx];
                  if (!scoop) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="flex min-h-[56px] items-center justify-between rounded-2xl border border-dashed border-[#1738B8]/30 bg-[#FAF6EE]/60 px-4 py-2 dark:border-royal-200/25 dark:bg-[#0C1326]/60"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 rounded-full border border-dashed border-[#1738B8]/40 dark:border-[#FAF6EE]/40"
                          />
                          <span className="text-xs sm:text-sm font-medium text-[#1738B8]/65 dark:text-[#FAF6EE]/65">
                            Slot {idx + 1} — Empty slot
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={scoop.instanceId}
                      className="flex min-h-[56px] items-center justify-between gap-2 rounded-2xl border border-[#1738B8]/20 bg-[#FAF6EE] pl-4 pr-2 py-1.5 dark:border-royal-200/20 dark:bg-[#0C1326]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-[#1738B8]/40"
                          style={{ backgroundColor: scoop.flavour.color }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#1738B8] dark:text-[#FAF6EE]">
                            {scoop.flavour.name}
                          </p>
                          <p className="text-xs text-[#1738B8]/75 dark:text-[#FAF6EE]/75">
                            Slot {idx + 1} · {formatPrice(scoop.flavour.price)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveScoop(scoop.instanceId)}
                        aria-label={`Remove ${scoop.flavour.name} from slot ${
                          idx + 1
                        }`}
                        className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg text-[#1738B8] hover:bg-[#1738B8]/10 active:scale-95 dark:text-[#FAF6EE] dark:hover:bg-white/10"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Live region for >3 scoop limit & cart feedback */}
              <div aria-live="polite" className="min-h-[24px]">
                {limitFeedback && (
                  <p
                    role="status"
                    className="rounded-lg border border-amber-600/40 bg-amber-100 px-3 py-2 text-xs sm:text-sm font-semibold text-amber-950 dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-100"
                  >
                    {limitFeedback}
                  </p>
                )}
                {addedToCartNotice && !limitFeedback && (
                  <p
                    role="status"
                    className="rounded-lg border border-emerald-600/40 bg-emerald-100 px-3 py-2 text-xs sm:text-sm font-semibold text-emerald-950 dark:border-emerald-400/40 dark:bg-emerald-950/60 dark:text-emerald-100"
                  >
                    Added your {scoops.length}-scoop Vallabo cup to the cart.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Action Bar (sticky on tall viewports >=720px, static on short screens) */}
          <div className="[@media(min-height:720px)]:sticky [@media(min-height:720px)]:bottom-0 z-30 rounded-b-2xl border-t border-[#1738B8]/20 bg-white px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-3 dark:border-royal-200/20 dark:bg-[#0C1326]">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 sm:gap-3">
                  <span className="shrink-0 rounded-lg bg-[#FAF6EE] px-2 py-0.5 sm:px-2.5 sm:py-1 text-xs sm:text-sm font-bold text-[#1738B8] border border-[#1738B8]/20 dark:bg-[#141E38] dark:text-[#FAF6EE] dark:border-royal-200/20">
                    {scoops.length} / {MAX_SCOOPS} scoops
                  </span>
                  <span className="font-display text-xs sm:text-base font-bold text-[#1738B8] dark:text-[#FAF6EE]">
                    {priceSummary.totalLabel}
                  </span>
                </div>
                {priceSummary.priceOnRequestNames.length > 0 && (
                  <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#1738B8]/80 dark:text-[#FAF6EE]/80">
                    Price on request:{' '}
                    {priceSummary.priceOnRequestNames.join(', ')}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                {onOpenCart && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    aria-label={`Open cart, ${cartCount} items`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1738B8]/30 bg-[#FAF6EE] px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1738B8] hover:bg-[#1738B8]/10 active:scale-[0.98] dark:border-royal-200/30 dark:bg-[#141E38] dark:text-[#FAF6EE] dark:hover:bg-white/10"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Cart ({cartCount})</span>
                  </button>
                )}

                {onAddCupToCart && (
                  <button
                    type="button"
                    onClick={handleAddCup}
                    disabled={scoops.length === 0}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold active:scale-[0.98] disabled:cursor-not-allowed ${
                      scoops.length >= 1
                        ? 'bg-[#1738B8] text-[#FAF6EE] hover:bg-[#122B8F]'
                        : 'border border-[#1738B8]/25 bg-[#FAF6EE] text-[#1738B8]/55 opacity-60 dark:border-royal-200/25 dark:bg-[#141E38] dark:text-[#FAF6EE]/55'
                    }`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add cup to cart</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CupBuilder;
