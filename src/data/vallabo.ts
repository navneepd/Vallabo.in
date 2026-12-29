export type FlavourCategory =
  | 'Classic'
  | 'Chocolate & Nut'
  | 'Fruit & Fresh'
  | 'Regional & Special';

export type FlavourSource = 'zomato' | 'vallabo.in';

export type ScoopFleckType =
  | 'none'
  | 'specks'
  | 'shards'
  | 'nibs'
  | 'crumble'
  | 'seeds'
  | 'swirl';

export interface ScoopVisual {
  fleckType: ScoopFleckType;
  fleckColor: string;
  fleckColor2?: string;
  fleckSize: number;
  fleckCount: number;
}

export interface Flavour {
  id: string;
  name: string;
  description: string;
  /** Price in INR from Zomato delivery menu, or null when price is on request */
  price?: number | null;
  source: FlavourSource;
  /** Primary scoop & wheel swatch background hex */
  color: string;
  /** Accessible foreground text hex on top of `color` */
  textColor: string;
  category: FlavourCategory;
  tags: string[];
  scoopVisual: ScoopVisual;
}

export interface ShopLink {
  label: string;
  href: string;
}

export interface LocationItem {
  id: string;
  name: string;
  address: string;
  hours?: string;
  phone?: string;
  phoneHref?: string;
  mapHref?: string;
  zomatoHref?: string;
  deliveryOnly?: boolean;
}

export interface ShopInfo {
  name: string;
  shortName: string;
  tagline: string;
  city: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  hours: string;
  phone: string;
  phoneHref: string;
  locations: LocationItem[];
  links: {
    instagram: ShopLink;
    facebook: ShopLink;
    zomato: ShopLink;
    map: ShopLink;
  };
  menuPricingNote: string;
}

export interface StoryHighlight {
  title: string;
  detail: string;
}

export interface StoryContent {
  eyebrow: string;
  heading: string;
  lead: string;
  paragraphs: string[];
  highlights: StoryHighlight[];
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  accentColor: string;
  placeholderNote: string;
}

export const MENU_PRICING_NOTE =
  'Zomato prices shown are from our Zomato delivery menu and may vary in-store or by portion. Items listed from vallabo.in show "Price on request".';

export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) {
    return 'Price on request';
  }
  return `₹${price}`;
}

/**
 * 24 flavours for Vallabo Ice Cream (Guwahati):
 * - 13 flavours with Zomato delivery menu prices (`source: 'zomato'`)
 * - 11 flavours from vallabo.in with `price: null` (`source: 'vallabo.in'`)
 */
export const FLAVOURS: Flavour[] = [
  // --- Zomato delivery menu (13 flavours, exact names & prices preserved, no "sorbet") ---
  {
    id: 'madagascar-vanilla',
    name: 'Madagascar Vanilla Bean',
    description: 'Smooth, creamy vanilla bean ice cream with fine vanilla specks.',
    price: 140,
    source: 'zomato',
    color: '#F5E6C8',
    textColor: '#10205C',
    category: 'Classic',
    tags: ['Classic', 'Zomato'],
    scoopVisual: {
      fleckType: 'specks',
      fleckColor: '#3B2818',
      fleckSize: 0.016,
      fleckCount: 42,
    },
  },
  {
    id: 'belgian-dark-chocolate',
    name: 'Belgian Dark Chocolate',
    description: 'Rich, velvety dark chocolate scoop with deep cocoa notes.',
    price: 165,
    source: 'zomato',
    color: '#3B231A',
    textColor: '#FDF8EE',
    category: 'Chocolate & Nut',
    tags: ['Rich', 'Zomato'],
    scoopVisual: {
      fleckType: 'shards',
      fleckColor: '#1E100B',
      fleckColor2: '#5A3728',
      fleckSize: 0.032,
      fleckCount: 28,
    },
  },
  {
    id: 'assam-ctc-chai',
    name: 'Assam Chai Caramel',
    description: 'Creamy Assam tea-inspired scoop balanced with smooth caramel notes.',
    price: 175,
    source: 'zomato',
    color: '#C87D4B',
    textColor: '#FFFDF9',
    category: 'Regional & Special',
    tags: ['Guwahati', 'Zomato'],
    scoopVisual: {
      fleckType: 'swirl',
      fleckColor: '#8B4513',
      fleckColor2: '#F2C078',
      fleckSize: 0.026,
      fleckCount: 32,
    },
  },
  {
    id: 'roasted-pistachio',
    name: 'Roasted Pistachio',
    description: 'Creamy pistachio ice cream with crunchy roasted nut pieces.',
    price: 190,
    source: 'zomato',
    color: '#A8C686',
    textColor: '#10205C',
    category: 'Chocolate & Nut',
    tags: ['Nutty', 'Zomato'],
    scoopVisual: {
      fleckType: 'nibs',
      fleckColor: '#5B7A3B',
      fleckColor2: '#DFC99B',
      fleckSize: 0.03,
      fleckCount: 30,
    },
  },
  {
    id: 'alphonso-mango',
    name: 'Alphonso Mango',
    description: 'Bright, smooth Alphonso mango ice cream with tropical sweetness.',
    price: 160,
    source: 'zomato',
    color: '#F7B538',
    textColor: '#10205C',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'Zomato'],
    scoopVisual: {
      fleckType: 'swirl',
      fleckColor: '#E08A1E',
      fleckColor2: '#FFE082',
      fleckSize: 0.024,
      fleckCount: 24,
    },
  },
  {
    id: 'strawberry-compote',
    name: 'Strawberry Compote',
    description: 'Creamy strawberry scoop with sweet berry ribbons throughout.',
    price: 155,
    source: 'zomato',
    color: '#E86A82',
    textColor: '#FFFDF9',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'Zomato'],
    scoopVisual: {
      fleckType: 'seeds',
      fleckColor: '#9E1F3C',
      fleckColor2: '#FFD6DF',
      fleckSize: 0.022,
      fleckCount: 34,
    },
  },
  {
    id: 'salted-butter-caramel',
    name: 'Salted Butter Caramel',
    description: 'Smooth butter caramel ice cream with a clean pinch of salt.',
    price: 170,
    source: 'zomato',
    color: '#D98A3C',
    textColor: '#FFFDF9',
    category: 'Classic',
    tags: ['Sweet & Salty', 'Zomato'],
    scoopVisual: {
      fleckType: 'swirl',
      fleckColor: '#9E5418',
      fleckColor2: '#FFE4B5',
      fleckSize: 0.025,
      fleckCount: 28,
    },
  },
  {
    id: 'hazelnut-praline',
    name: 'Hazelnut Praline Crunch',
    description: 'Creamy hazelnut scoop layered with crisp praline crunch.',
    price: 195,
    source: 'zomato',
    color: '#8C5E3C',
    textColor: '#FDF8EE',
    category: 'Chocolate & Nut',
    tags: ['Nutty', 'Zomato'],
    scoopVisual: {
      fleckType: 'nibs',
      fleckColor: '#4A2C16',
      fleckColor2: '#E3B26B',
      fleckSize: 0.032,
      fleckCount: 32,
    },
  },
  {
    id: 'cookies-and-cream',
    name: 'Cookies & Cream',
    description: 'Sweet cream base folded with crunchy dark cocoa cookie pieces.',
    price: 160,
    source: 'zomato',
    color: '#D9D6D0',
    textColor: '#10205C',
    category: 'Classic',
    tags: ['Crunchy', 'Zomato'],
    scoopVisual: {
      fleckType: 'crumble',
      fleckColor: '#231F20',
      fleckColor2: '#4A4340',
      fleckSize: 0.036,
      fleckCount: 36,
    },
  },
  {
    id: 'filter-kaapi',
    name: 'South Indian Filter Coffee',
    description: 'Smooth coffee ice cream with bold roasted coffee aroma.',
    price: 165,
    source: 'zomato',
    color: '#6F4E37',
    textColor: '#FDF8EE',
    category: 'Regional & Special',
    tags: ['Coffee', 'Zomato'],
    scoopVisual: {
      fleckType: 'specks',
      fleckColor: '#2F1B10',
      fleckColor2: '#A67B5B',
      fleckSize: 0.02,
      fleckCount: 38,
    },
  },
  {
    id: 'black-sesame-jaggery',
    name: 'Black Sesame & Jaggery',
    description: 'Nutty black sesame ice cream paired with warm jaggery sweetness.',
    price: 185,
    source: 'zomato',
    color: '#343A46',
    textColor: '#FDF8EE',
    category: 'Regional & Special',
    tags: ['Nutty', 'Zomato'],
    scoopVisual: {
      fleckType: 'seeds',
      fleckColor: '#12151C',
      fleckColor2: '#C58B4B',
      fleckSize: 0.018,
      fleckCount: 44,
    },
  },
  {
    id: 'kaffir-lime-lychee',
    name: 'Lychee & Lime',
    description: 'Refreshing lychee and zesty lime scoop with a crisp fruit finish.',
    price: 150,
    source: 'zomato',
    color: '#D8F3DC',
    textColor: '#10205C',
    category: 'Fruit & Fresh',
    tags: ['Refreshing', 'Zomato'],
    scoopVisual: {
      fleckType: 'specks',
      fleckColor: '#52B788',
      fleckColor2: '#FFFFFF',
      fleckSize: 0.02,
      fleckCount: 28,
    },
  },
  {
    id: 'royal-blueberry-cheesecake',
    name: 'Blueberry Cheesecake',
    description: 'Creamy cheesecake-style scoop with blueberry swirl and biscuit crumble.',
    price: 185,
    source: 'zomato',
    color: '#5B6EE1',
    textColor: '#FFFDF9',
    category: 'Classic',
    tags: ['Creamy', 'Zomato'],
    scoopVisual: {
      fleckType: 'crumble',
      fleckColor: '#2E3A8C',
      fleckColor2: '#E7C98F',
      fleckSize: 0.032,
      fleckCount: 30,
    },
  },

  // --- vallabo.in flavours (11 flavours, price: null -> "Price on request") ---
  {
    id: 'vallabo-mango',
    name: 'Mango',
    description: 'Smooth, sweet mango ice cream with bright fruit flavour.',
    price: null,
    source: 'vallabo.in',
    color: '#FFC043',
    textColor: '#10205C',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'swirl',
      fleckColor: '#E58E1A',
      fleckSize: 0.022,
      fleckCount: 20,
    },
  },
  {
    id: 'vallabo-alphonso-mango',
    name: 'Alphonso Mango',
    description: 'Creamy Alphonso mango scoop listed on vallabo.in.',
    price: null,
    source: 'vallabo.in',
    color: '#F4A62A',
    textColor: '#10205C',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'swirl',
      fleckColor: '#D97B12',
      fleckColor2: '#FFE399',
      fleckSize: 0.024,
      fleckCount: 24,
    },
  },
  {
    id: 'vallabo-roasted-pistachio',
    name: 'Roasted Pistachio',
    description: 'Nutty roasted pistachio ice cream listed on vallabo.in.',
    price: null,
    source: 'vallabo.in',
    color: '#99BD73',
    textColor: '#10205C',
    category: 'Chocolate & Nut',
    tags: ['Nutty', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'nibs',
      fleckColor: '#4E6B31',
      fleckColor2: '#E3CFA6',
      fleckSize: 0.03,
      fleckCount: 30,
    },
  },
  {
    id: 'vallabo-dutch-choco-mocha',
    name: 'Dutch Choco Mocha',
    description: 'Smooth chocolate and coffee blend with rich cocoa depth.',
    price: null,
    source: 'vallabo.in',
    color: '#4B2E24',
    textColor: '#FDF8EE',
    category: 'Chocolate & Nut',
    tags: ['Chocolate', 'Coffee', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'shards',
      fleckColor: '#26140E',
      fleckColor2: '#8B5E4B',
      fleckSize: 0.028,
      fleckCount: 30,
    },
  },
  {
    id: 'vallabo-cookie-cream',
    name: 'Cookie Cream',
    description: 'Creamy vanilla base with dark biscuit crunch throughout.',
    price: null,
    source: 'vallabo.in',
    color: '#E5E1D8',
    textColor: '#10205C',
    category: 'Classic',
    tags: ['Crunchy', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'crumble',
      fleckColor: '#2B2523',
      fleckSize: 0.034,
      fleckCount: 34,
    },
  },
  {
    id: 'vallabo-american-soda',
    name: 'American Soda',
    description: 'Playful, refreshing soda-inspired scoop with a crisp finish.',
    price: null,
    source: 'vallabo.in',
    color: '#7EC8E3',
    textColor: '#10205C',
    category: 'Regional & Special',
    tags: ['Refreshing', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'specks',
      fleckColor: '#FFFFFF',
      fleckColor2: '#2B7A9B',
      fleckSize: 0.02,
      fleckCount: 30,
    },
  },
  {
    id: 'vallabo-fig-honey',
    name: 'Fig & Honey',
    description: 'Creamy fig ice cream sweetened with smooth honey notes.',
    price: null,
    source: 'vallabo.in',
    color: '#B87A6B',
    textColor: '#FFFDF9',
    category: 'Regional & Special',
    tags: ['Fruit', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'seeds',
      fleckColor: '#6E372D',
      fleckColor2: '#F5C97B',
      fleckSize: 0.02,
      fleckCount: 36,
    },
  },
  {
    id: 'vallabo-blueberry',
    name: 'Blueberry',
    description: 'Smooth blueberry ice cream with bright berry colour and taste.',
    price: null,
    source: 'vallabo.in',
    color: '#6A5ACD',
    textColor: '#FFFDF9',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'swirl',
      fleckColor: '#3E3294',
      fleckColor2: '#A89CF2',
      fleckSize: 0.025,
      fleckCount: 28,
    },
  },
  {
    id: 'vallabo-spicy-guava',
    name: 'Spicy Guava',
    description: 'Refreshing pink guava scoop with a lively hint of spice.',
    price: null,
    source: 'vallabo.in',
    color: '#F28482',
    textColor: '#10205C',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'Spiced', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'specks',
      fleckColor: '#B52B2B',
      fleckColor2: '#FFE5E5',
      fleckSize: 0.02,
      fleckCount: 34,
    },
  },
  {
    id: 'vallabo-strawberry-pulp',
    name: 'Strawberry Pulp',
    description: 'Fruity strawberry scoop made with rich berry pulp texture.',
    price: null,
    source: 'vallabo.in',
    color: '#E05A76',
    textColor: '#FFFDF9',
    category: 'Fruit & Fresh',
    tags: ['Fruit', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'seeds',
      fleckColor: '#8F1D36',
      fleckColor2: '#FFC2CF',
      fleckSize: 0.02,
      fleckCount: 32,
    },
  },
  {
    id: 'vallabo-pan-masala-delight',
    name: 'Pan Masala Delight',
    description: 'Aromatic paan-inspired ice cream with sweet, refreshing notes.',
    price: null,
    source: 'vallabo.in',
    color: '#6BBF59',
    textColor: '#10205C',
    category: 'Regional & Special',
    tags: ['Paan', 'vallabo.in'],
    scoopVisual: {
      fleckType: 'crumble',
      fleckColor: '#276622',
      fleckColor2: '#F26B8A',
      fleckSize: 0.026,
      fleckCount: 32,
    },
  },
];

export const SHOP_INFO: ShopInfo = {
  name: 'Vallabo Ice Cream',
  shortName: 'Vallabo',
  tagline: 'Guwahati · Rajgarh Road, Rehabari & Chandmari',
  city: 'Guwahati, Assam',
  addressLine1: 'Icon Academy, Rajgarh Road, Sarania Hills',
  addressLine2: 'Guwahati, Assam 781003',
  landmark: 'Icon Academy, Rajgarh Road',
  hours: 'Daily: 12:30 PM – 10:30 PM',
  phone: '+91 91814 48976',
  phoneHref: 'tel:+919181448976',
  locations: [
    {
      id: 'rajgarh',
      name: 'Rajgarh Road Parlour',
      address: 'Icon Academy, Rajgarh Road, Sarania Hills, 781003',
      hours: 'Daily: 12:30 PM – 10:30 PM',
      phone: '+91 91814 48976',
      phoneHref: 'tel:+919181448976',
      mapHref: 'https://maps.app.goo.gl/HbHoihFjhL9LBtSw7',
    },
    {
      id: 'rehabari',
      name: 'Rehabari Mobile Parlour',
      address: 'Rehabari mobile parlour, opp. Guru Nanak High School, 781008',
      hours: 'Mon–Fri: 11:00 AM – 10:00 PM, Sat–Sun: 11:00 AM – 11:00 PM',
      phone: '+91 83390 73315',
      phoneHref: 'tel:+918339073315',
    },
    {
      id: 'chandmari',
      name: 'Chandmari',
      address: 'Chandmari: Zomato delivery only.',
      zomatoHref: 'https://www.zomato.com/guwahati/vallabo-ice-cream-chandmari/order',
      deliveryOnly: true,
    },
  ],
  links: {
    instagram: {
      label: 'Instagram',
      href: 'https://www.instagram.com/vallaboicecream/',
    },
    facebook: {
      label: 'Facebook',
      href: 'https://www.facebook.com/profile.php?id=61587982767696',
    },
    zomato: {
      label: 'Order on Zomato',
      href: 'https://www.zomato.com/guwahati/vallabo-ice-cream-chandmari/order',
    },
    map: {
      label: 'Open in Maps',
      href: 'https://maps.app.goo.gl/HbHoihFjhL9LBtSw7',
    },
  },
  menuPricingNote: MENU_PRICING_NOTE,
};

export const STORY_CONTENT: StoryContent = {
  eyebrow: 'Guwahati',
  heading: 'Vallabo Ice Cream, Guwahati',
  lead: 'Vallabo Ice Cream serves 24 flavours across our Rajgarh Road parlour, Rehabari mobile parlour, and Chandmari Zomato delivery.',
  paragraphs: [
    'The menu spans 13 Zomato delivery items and 11 additional flavours listed on vallabo.in, including classics, chocolate and nut blends, fruit scoops, and regional specials.',
    'Visit our Rajgarh Road or Rehabari parlour in person, or order directly from Chandmari via Zomato.',
  ],
  highlights: [
    {
      title: '24 Flavours',
      detail: '13 Zomato delivery favourites plus 11 flavours from vallabo.in.',
    },
    {
      title: '3 Guwahati Spots',
      detail: 'Rajgarh Road parlour, Rehabari mobile parlour, and Chandmari Zomato delivery.',
    },
    {
      title: 'Custom 3-Scoop Cups',
      detail: 'Build and preview your own cup combination in interactive 3D.',
    },
  ],
};

function makePlaceholderSvg(title: string, bg: string, fg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <rect width="800" height="600" fill="${bg}"/>
    <rect x="28" y="28" width="744" height="544" rx="16" fill="none" stroke="${fg}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 8"/>
    <rect x="348" y="218" width="104" height="76" rx="8" fill="none" stroke="${fg}" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M362 278 L390 250 L412 270 L426 258 L438 278" fill="none" stroke="${fg}" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="400" y="346" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="${fg}">Photo slot: ${title}</text>
    <text x="400" y="378" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="${fg}" fill-opacity="0.72">4:3 · 800×600 placeholder</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-1',
    title: 'Double & Triple Scoop Cups',
    caption: 'Custom scoop cups served in our signature royal blue.',
    imageUrl: makePlaceholderSvg('Signature Scoop Cups', '#1738B8', '#FDF8EE'),
    accentColor: '#1738B8',
    placeholderNote: 'Photo placeholder — swap with cup closeup',
  },
  {
    id: 'gallery-2',
    title: 'Assam Chai Caramel',
    caption: 'Creamy tea-inspired scoop with caramel notes.',
    imageUrl: makePlaceholderSvg('Assam Chai Caramel', '#C87D4B', '#FFFDF9'),
    accentColor: '#C87D4B',
    placeholderNote: 'Photo placeholder — swap with flavour tub photo',
  },
  {
    id: 'gallery-3',
    title: 'Mango & Fruit Scoops',
    caption: 'Bright mango, guava, and berry scoops for warm Guwahati afternoons.',
    imageUrl: makePlaceholderSvg('Fruit Flavours', '#F7B538', '#10205C'),
    accentColor: '#F7B538',
    placeholderNote: 'Photo placeholder — swap with fruit scoop photo',
  },
  {
    id: 'gallery-4',
    title: 'Dark Chocolate & Nuts',
    caption: 'Belgian dark chocolate, hazelnut praline, and roasted pistachio.',
    imageUrl: makePlaceholderSvg('Chocolate & Nuts', '#3B231A', '#FDF8EE'),
    accentColor: '#3B231A',
    placeholderNote: 'Photo placeholder — swap with chocolate scoop photo',
  },
  {
    id: 'gallery-5',
    title: 'Rajgarh Road Parlour',
    caption: 'Visit us at Icon Academy, Rajgarh Road, Sarania Hills.',
    imageUrl: makePlaceholderSvg('Rajgarh Road Parlour', '#5B6EE1', '#FFFDF9'),
    accentColor: '#5B6EE1',
    placeholderNote: 'Photo placeholder — swap with store interior photo',
  },
  {
    id: 'gallery-6',
    title: 'Rehabari Mobile Parlour',
    caption: 'Opposite Guru Nanak High School, Rehabari.',
    imageUrl: makePlaceholderSvg('Rehabari Mobile Parlour', '#A8C686', '#10205C'),
    accentColor: '#A8C686',
    placeholderNote: 'Photo placeholder — swap with mobile parlour photo',
  },
];
