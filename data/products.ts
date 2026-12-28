export interface ProductSize {
  label: string;
  dimensions: string;
  price: number;
}

export interface ProductMaterial {
  label: string;
  slug: string;
}

export interface ProductFinish {
  label: string;
  slug: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryLabel?: string;
  description: string;
  longDescription: string;
  price: number;
  pricePrefix?: string;
  unitLabel?: string;
  minOrderQty?: number;
  sizeSelectorLabel?: string;
  comparePrice?: number;
  category: 'sculptures' | 'figurines' | 'home' | 'collectibles' | 'limited';
  categorySlug?: string;
  categorySlugs?: string[];
  subcategorySlugs?: string[];
  isCustomizable?: boolean;
  images: string[];
  model?: string;
  hasModel?: boolean;
  modelUrl?: string;
  color?: string;
  isMadeToOrder?: boolean;
  dimensions?: string;
  weight?: string;
  sizes: ProductSize[];
  materials: ProductMaterial[];
  finishes: ProductFinish[];
  available: boolean;
  madeToOrder: boolean;
  badge?: string;
  details: {
    description: string;
    shipping: string;
    care: string;
    specifications?: string;
  };
  colors: string[];
  relatedSlugs: string[];
}

const BASE_PRODUCTS: Product[] = [
  {
    id: 'prod_portrait',
    slug: 'custom-portrait-sculpture',
    name: 'Custom Portrait Sculpture',
    categoryLabel: 'CUSTOM PORTRAIT SCULPTURE',
    description: 'Personalized portrait sculptures made from customer photographs.',
    longDescription: 'Personalized portrait sculptures created from your photographs and produced to order. Digitally sculpted from your reference images and produced from the selected studio material and finish.',
    price: 8499,
    pricePrefix: 'From ',
    comparePrice: 10990,
    category: 'sculptures',
    categorySlug: 'gifts',
    categorySlugs: ['gifts', 'custom-creations'],
    subcategorySlugs: ['personalized-gifts', 'name-photo-gifts', 'customer-provided-ideas', 'made-to-order-products'],
    isCustomizable: true,
    images: [
      '/images/products/custom-portrait-sculpture/primary.webp',
      '/images/products/custom-portrait-sculpture/gallery-01.webp',
      '/images/products/custom-portrait-sculpture/gallery-03.webp',
    ],
    model: '/models/kala-final-print.glb',
    modelUrl: '/models/kala-final-print.glb',
    hasModel: true,
    sizes: [
      { label: '10 Inch', dimensions: '10" Height (~250 mm)', price: 8499 },
      { label: '15 Inch', dimensions: '15" Height (~380 mm)', price: 13999 },
      { label: '18 Inch', dimensions: '18" Height (~455 mm)', price: 17999 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Studio Grey', slug: 'studio-grey' },
      { label: 'Warm Sandstone', slug: 'warm-sandstone' },
      { label: 'Light Black Graphite', slug: 'light-black-graphite' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'CUSTOM',
    details: {
      description: 'Personalized portrait sculptures created from your photographs and produced to order. Digitally sculpted from your reference images to capture likeness, expression, and form.',
      shipping: 'Made to order. Delivery time varies by object, size, finishing requirements and destination.',
      care: 'Display on a flat, stable surface. Dust with a soft micro-fiber cloth. Avoid prolonged direct high heat.',
      specifications: 'Source: Customer Photographs · Production: 3D printed to order · Finishing: Studio hand-finished',
    },
    colors: ['#A8A8A6', '#C8B89F', '#242424'],
    relatedSlugs: ['heritage-nandi-sculpture', 'personalized-name-sculpture', 'nataraja-statement-sculpture'],
  },
  {
    id: 'prod_heritage_nandi',
    slug: 'heritage-nandi-sculpture',
    name: 'Nandi Sacred Temple Sculpture',
    categoryLabel: 'HERITAGE COLLECTION',
    description: 'Detailed Indian-inspired sculptures and collectible statues.',
    longDescription: 'A detailed sculpture of the sacred temple Nandi bull. Sculpted with classical South Indian temple iconography, featuring ceremonial bell garlands, ornate embroidered saddle cloth, and plinth. Produced to order from the selected studio material and finish.',
    price: 2490,
    pricePrefix: 'From ',
    comparePrice: 3490,
    category: 'collectibles',
    categorySlug: 'god-idols',
    categorySlugs: ['god-idols', 'home-decor'],
    subcategorySlugs: ['shiva', 'other-deity-idols', 'showpieces', 'decorative-sculptures'],
    isCustomizable: false,
    images: [
      '/images/products/heritage-nandi-sculpture/primary.webp',
      '/images/products/heritage-nandi-sculpture/gallery-01.webp',
      '/images/products/heritage-nandi-sculpture/gallery-02.webp',
      '/images/products/heritage-nandi-sculpture/gallery-03.webp',
      '/images/products/heritage-nandi-sculpture/gallery-04.webp',
      '/images/products/heritage-nandi-sculpture/gallery-05.webp',
      '/images/products/heritage-nandi-sculpture/gallery-06.webp',
    ],
    model: '/models/nandi-temple-sculpture.glb',
    modelUrl: '/models/nandi-temple-sculpture.glb',
    hasModel: true,
    sizes: [
      { label: 'Altar Small', dimensions: '120 × 70 × 60 mm', price: 2490 },
      { label: 'Temple Classic', dimensions: '200 × 120 × 100 mm', price: 4990 },
      { label: 'Heritage Grand', dimensions: '350 × 210 × 180 mm', price: 11990 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Temple Bronze', slug: 'temple-bronze' },
      { label: 'Carved Granite Matte', slug: 'granite-matte' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'NEW',
    details: {
      description: 'Detailed South Indian inspired sculpture. Sculptural details including the neck garland and sacred contours are carefully reproduced.',
      shipping: 'Made to order. Delivery time varies by object, size, finishing requirements and destination.',
      care: 'Clean with a soft dry brush or cloth. Suitable for interior display and executive desks.',
    },
    colors: ['#4A3728', '#2A2D30'],
    relatedSlugs: ['nataraja-statement-sculpture', 'custom-portrait-sculpture', 'personalized-name-sculpture'],
  },
  {
    id: 'prod_personalized_name',
    slug: 'personalized-name-sculpture',
    name: 'Custom Name Keychain',
    categoryLabel: 'CUSTOM KEYCHAINS',
    description: 'Custom 3D printed dual-color name keychains made to order.',
    longDescription: 'Personalized 3D printed dual-color name keychains crafted with crisp raised lettering and an integrated keyring loop. Starting at ₹50 per keychain with a minimum order quantity of 5 pieces. Made to order for gifting, events, teams, and bulk orders.',
    price: 50,
    pricePrefix: 'From ',
    unitLabel: 'per keychain',
    minOrderQty: 5,
    category: 'home',
    categorySlug: 'gifts',
    categorySlugs: ['gifts', 'custom-creations'],
    subcategorySlugs: ['keychains', 'personalized-gifts', 'name-photo-gifts', 'personalized-designs'],
    isCustomizable: true,
    dimensions: 'Custom Name · Keyring Loop',
    images: ['/images/products/personalized-name-sculpture.jpg'],
    model: '/models/personalized-name-sculpture.glb',
    modelUrl: '/models/personalized-name-sculpture.glb',
    hasModel: true,
    sizes: [],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Chalk White', slug: 'chalk-white' },
      { label: 'Brushed Graphite', slug: 'brushed-graphite' },
      { label: 'Obsidian Matte', slug: 'obsidian-matte' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'CUSTOM',
    details: {
      description: 'Personalized with your chosen name, word, or initials with raised dual-color lettering and a built-in keyring loop. Starting at ₹50 per keychain (MOQ: 5 pieces).',
      shipping: 'Made to order (MOQ: 5 keychains). Final price depends on name length, size, and color finish. Delivery time varies by order quantity and destination.',
      care: 'Wipe with a clean damp cloth. Avoid prolonged direct high heat.',
      specifications: 'Starting Price: ₹50 per keychain · Minimum Order Quantity: 5 pieces · Production: 3D printed to order',
    },
    colors: ['#ECEAE4', '#2A2A2A', '#C4B5A0'],
    relatedSlugs: ['custom-portrait-sculpture', 'heritage-nandi-sculpture', 'nataraja-statement-sculpture'],
  },
  {
    id: 'prod_statement_nataraja',
    slug: 'nataraja-statement-sculpture',
    name: 'Nataraja Cosmic Statement Sculpture',
    categoryLabel: 'STATEMENT SCULPTURES',
    description: 'Large-format and premium sculptural pieces.',
    longDescription: 'A commanding representation of Lord Shiva as Nataraja in the cosmic dance of creation and dissolution. Features the detailed arch of flames (Prabhamandala), locks of hair, damaru drum, and lotus pedestal.',
    price: 6990,
    pricePrefix: 'From ',
    comparePrice: 9990,
    category: 'sculptures',
    categorySlug: 'god-idols',
    categorySlugs: ['god-idols', 'home-decor'],
    subcategorySlugs: ['shiva', 'decorative-sculptures', 'showpieces'],
    isCustomizable: false,
    images: ['/images/products/nataraja-statement-sculpture.jpg'],
    model: '/models/nataraja-statement-sculpture.glb',
    modelUrl: '/models/nataraja-statement-sculpture.glb',
    hasModel: true,
    sizes: [
      { label: 'Studio Edition', dimensions: '250 × 200 × 90 mm', price: 6990 },
      { label: 'Gallery Large', dimensions: '450 × 360 × 160 mm', price: 16990 },
      { label: 'Monument Architectural', dimensions: '850 × 680 × 300 mm', price: 42000 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Chola Antique Bronze', slug: 'chola-bronze' },
      { label: 'Ebony Matte', slug: 'ebony-matte' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'LIMITED',
    details: {
      description: 'Detailed cultural sculpture incorporating the flame circle, expressive posture, and dynamic drapery.',
      shipping: 'Made to order. Delivery time varies by object, size, finishing requirements and destination.',
      care: 'Display as an architectural focal piece. Dust with soft feather or microfiber duster.',
    },
    colors: ['#5C4033', '#1E1E1E'],
    relatedSlugs: ['heritage-nandi-sculpture', 'custom-portrait-sculpture', 'personalized-name-sculpture'],
  },
  {
    id: 'prod_kala',
    slug: 'kala-portrait-statue',
    name: 'Kalanidhi Bespoke Portrait Statue',
    description: 'Figurative portrait sculpture produced to order.',
    longDescription: 'A custom figurative sculpture celebrating portrait craftsmanship. Digitally sculpted from reference photographs and produced using Layerxyz\'s 3D printing workflow.',
    price: 8499,
    pricePrefix: 'From ',
    comparePrice: 10990,
    category: 'figurines',
    categorySlug: 'leaders-icons',
    categorySlugs: ['leaders-icons', 'custom-creations'],
    subcategorySlugs: ['tamil-icons', 'famous-personalities', 'political-leaders', 'made-to-order-products'],
    isCustomizable: true,
    images: [
      '/images/products/kala-portrait-statue/primary.webp',
      '/images/products/kala-statue-optimized.jpg',
    ],
    model: '/models/kala-final-print.glb',
    sizes: [
      { label: '10 Inch', dimensions: '10" Height (~250 mm)', price: 8499 },
      { label: '15 Inch', dimensions: '15" Height (~380 mm)', price: 13999 },
      { label: '18 Inch', dimensions: '18" Height (~455 mm)', price: 17999 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Studio Grey', slug: 'studio-grey' },
      { label: 'Warm Sandstone', slug: 'warm-sandstone' },
      { label: 'Light Black Graphite', slug: 'light-black-graphite' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'CUSTOM',
    details: {
      description: 'A figurative portrait sculpture produced in our Coimbatore studio from reference photographs.',
      shipping: 'Made to order. Delivery time varies by object, size, finishing requirements and destination.',
      care: 'Display on a flat, stable surface. Dust with a soft micro-fiber cloth.',
      specifications: 'Source: Reference Photos · Production: 3D printed to order · Finishing: Studio hand-finished',
    },
    colors: ['#A8A8A6', '#C8B89F', '#242424'],
    relatedSlugs: ['custom-portrait-sculpture', 'thalapathy-vijay-figurine', 'thalapathy-vijay-bust'],
  },
  {
    id: 'prod_vishnu',
    slug: 'lord-vishnu-lotus-statue',
    name: 'Lord Vishnu Lotus Statue',
    categoryLabel: 'DEITY SCULPTURES',
    description: 'Devotional Lord Vishnu 3D printed statue on a sculpted lotus pedestal.',
    longDescription: 'A sacred representation of Lord Vishnu crafted with classical iconography, traditional ornaments, and a multi-petalled lotus pedestal. Produced to order in our Coimbatore studio.',
    price: 0,
    category: 'sculptures',
    categorySlug: 'god-idols',
    categorySlugs: ['god-idols', 'home-decor'],
    subcategorySlugs: ['other-deity-idols', 'showpieces', 'decorative-sculptures'],
    isCustomizable: true,
    images: ['/images/instagram/lord-vishnu-statue.webp'],
    sizes: [
      { label: 'Altar Standard', dimensions: 'Custom Scale (~200–250 mm)', price: 0 },
      { label: 'Temple Showcase', dimensions: 'Custom Scale (~300–450 mm)', price: 0 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Ivory Studio Matte', slug: 'chalk-white' },
      { label: 'Chola Antique Bronze', slug: 'chola-bronze' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'NEW',
    details: {
      description: 'Sacred deity idol sculpted with fine traditional jewelry and lotus base details, custom-sized on request.',
      shipping: 'Made to order. Delivery time varies by object, size, finishing requirements and destination.',
      care: 'Dust gently with a soft dry brush or microfiber cloth.',
    },
    colors: ['#ECEAE4', '#5C4033'],
    relatedSlugs: ['nataraja-statement-sculpture', 'heritage-nandi-sculpture', 'floating-figure-sculpture'],
  },
  {
    id: 'prod_floating_figure',
    slug: 'floating-figure-sculpture',
    name: 'Floating Suspended Figure Sculpture',
    categoryLabel: 'ARCHITECTURAL DÉCOR',
    description: 'Suspended human silhouette balanced across tensioned horizontal filaments.',
    longDescription: 'An artistic contemporary sculpture featuring a suspended human form braced between thin horizontal filaments inside a curved crescent cradle. Designed as a distinctive centerpiece for desks, shelves, and modern interiors.',
    price: 0,
    category: 'sculptures',
    categorySlug: 'home-decor',
    categorySlugs: ['home-decor', 'custom-creations'],
    subcategorySlugs: ['decorative-sculptures', 'showpieces', 'table-decor'],
    isCustomizable: true,
    images: ['/images/instagram/floating-figure-sculpture.webp'],
    sizes: [
      { label: 'Desk Piece', dimensions: 'Custom Display Scale', price: 0 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
    ],
    finishes: [
      { label: 'Chalk White Matte', slug: 'chalk-white' },
      { label: 'Obsidian Matte', slug: 'obsidian-matte' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'LIMITED',
    details: {
      description: 'Custom architectural display piece highlighting clean bridging geometry and minimalist sculptural presence.',
      shipping: 'Made to order. Care-packed for protective transit across India.',
      care: 'Handle by the solid crescent base. Dust gently with soft air or brush.',
    },
    colors: ['#ECEAE4', '#1E1E1E'],
    relatedSlugs: ['nataraja-statement-sculpture', 'lord-vishnu-lotus-statue', 'toothbrush-slider-holder'],
  },
  {
    id: 'prod_vijay_figurine',
    slug: 'thalapathy-vijay-figurine',
    name: 'Thalapathy Vijay Collectible Figurine',
    categoryLabel: 'COLLECTIBLE FIGURINES',
    description: 'Full-body standing character figurine in formal attire on a display base.',
    longDescription: 'Custom sculpted collectible figurine capturing an iconic standing pose, crisp suit tailoring, hairstyle detail, and an integrated display plinth. Made to order in Coimbatore.',
    price: 0,
    category: 'figurines',
    categorySlug: 'costume-idols',
    categorySlugs: ['costume-idols', 'toys-figurines', 'leaders-icons'],
    subcategorySlugs: ['movie-characters', 'character-miniatures', 'collectible-figures', 'tamil-icons'],
    isCustomizable: true,
    images: ['/images/instagram/vijay-figurine.webp'],
    sizes: [
      { label: 'Desk Collectible', dimensions: 'Custom Scale (~180–250 mm)', price: 0 },
      { label: 'Showcase Edition', dimensions: 'Custom Scale (~300 mm+)', price: 0 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Ivory Studio Matte', slug: 'chalk-white' },
      { label: 'Silk Gold Finish', slug: 'warm-sandstone' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'CUSTOM',
    details: {
      description: 'Full-body fan collectible and display figure printed cleanly to preserve suit folds and posture.',
      shipping: 'Made to order. Delivery time confirmed upon order review.',
      care: 'Display indoors on a level surface. Wipe with a soft dry cloth.',
    },
    colors: ['#ECEAE4', '#C8B89F'],
    relatedSlugs: ['thalapathy-vijay-bust', 'gold-silk-portrait-figurine', 'kala-portrait-statue'],
  },
  {
    id: 'prod_vijay_bust',
    slug: 'thalapathy-vijay-bust',
    name: 'Thalapathy Vijay Signature Bust',
    categoryLabel: 'LEADERS & ICONS',
    description: 'Detailed portrait bust capturing signature expression and hand gesture.',
    longDescription: 'Collectible character and personality portrait bust mounted on a clean oval display base, capturing expressive facial contours and formal jacket detailing.',
    price: 0,
    category: 'figurines',
    categorySlug: 'leaders-icons',
    categorySlugs: ['leaders-icons', 'costume-idols', 'toys-figurines'],
    subcategorySlugs: ['tamil-icons', 'famous-personalities', 'movie-characters', 'character-figures'],
    isCustomizable: true,
    images: ['/images/instagram/vijay-bust.webp'],
    sizes: [
      { label: 'Bust Display', dimensions: 'Custom Scale (~180–280 mm)', price: 0 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
    ],
    finishes: [
      { label: 'Chalk White Matte', slug: 'chalk-white' },
      { label: 'Light Black Graphite', slug: 'light-black-graphite' },
    ],
    available: true,
    madeToOrder: true,
    details: {
      description: 'Sculptural portrait bust crafted for desk shelves, fan collections, and personalised gifting.',
      shipping: 'Made to order. Quoted transparently prior to production.',
      care: 'Dust gently with a microfiber cloth.',
    },
    colors: ['#ECEAE4', '#242424'],
    relatedSlugs: ['thalapathy-vijay-figurine', 'custom-portrait-sculpture', 'kala-portrait-statue'],
  },
  {
    id: 'prod_gold_suit',
    slug: 'gold-silk-portrait-figurine',
    name: 'Silk Gold Standing Figurine',
    categoryLabel: 'PERSONALISED GIFTS',
    description: 'Full-body portrait figurine finished in lustrous silk gold metallic filament.',
    longDescription: 'Printed in silk-gold filament to highlight sculpted fabric creases and metallic sheen right out of the printer, set atop a chamfered display plinth.',
    price: 0,
    category: 'figurines',
    categorySlug: 'gifts',
    categorySlugs: ['gifts', 'awards-trophies', 'toys-figurines'],
    subcategorySlugs: ['personalized-gifts', 'custom-trophies', 'mementos', 'custom-figurines'],
    isCustomizable: true,
    images: ['/images/studio/gold-suit-figurine.webp'],
    sizes: [
      { label: 'Standard Trophy Scale', dimensions: 'Custom Scale (~180–250 mm)', price: 0 },
    ],
    materials: [
      { label: 'Silk Metallic PLA', slug: 'pla-pro-plus' },
    ],
    finishes: [
      { label: 'Silk Gold', slug: 'warm-sandstone' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'CUSTOM',
    details: {
      description: 'Custom standing portrait figurine ideal for milestone celebrations, recognition mementos, and personalised gifts.',
      shipping: 'Made to order. Shipping charges calculated based on destination.',
      care: 'Wipe with dry cloth; avoid abrasive cleaners.',
    },
    colors: ['#C8B89F'],
    relatedSlugs: ['thalapathy-vijay-figurine', 'multicolor-avatar-miniature', 'custom-portrait-sculpture'],
  },
  {
    id: 'prod_multicolor_avatar',
    slug: 'multicolor-avatar-miniature',
    name: 'Multi-Colour Avatar Miniature',
    categoryLabel: 'TOYS & FIGURINES',
    description: 'Custom multi-colour 3D printed character miniature with clean colour separation.',
    longDescription: 'Stylized full-body custom avatar figure printed directly with multi-colour filament changes — ideal for personalised desk mascots, gifts, and collectible miniatures.',
    price: 0,
    category: 'figurines',
    categorySlug: 'toys-figurines',
    categorySlugs: ['toys-figurines', 'gifts', 'custom-creations'],
    subcategorySlugs: ['miniatures', 'character-figures', 'custom-figurines', 'personalized-gifts'],
    isCustomizable: true,
    images: ['/images/studio/multicolor-avatar-figurine.webp'],
    sizes: [
      { label: 'Desk Miniature', dimensions: 'Custom Miniature Scale', price: 0 },
    ],
    materials: [
      { label: 'Multi-Colour PLA+', slug: 'pla-pro-plus' },
    ],
    finishes: [
      { label: 'Multi-Colour Direct Print', slug: 'smooth-matte' },
    ],
    available: true,
    madeToOrder: true,
    details: {
      description: 'Custom character miniature printed in coordinated filament colours directly from digital design files.',
      shipping: 'Made to order. Delivery timeline confirmed on enquiry.',
      care: 'Handle gently; keep on level surfaces.',
    },
    colors: ['#8B8680', '#ECEAE4'],
    relatedSlugs: ['thalapathy-vijay-figurine', 'gold-silk-portrait-figurine', 'personalized-name-sculpture'],
  },
  {
    id: 'prod_toothbrush_slider',
    slug: 'toothbrush-slider-holder',
    name: 'Toothbrush Slider Holder',
    categoryLabel: 'BATHROOM & UTILITY',
    description: 'Keep your toothbrush neatly organized with our minimalist Toothbrush Slider Holder. Its slim sliding design provides convenient storage while keeping your bathroom counter clean and clutter-free. A practical, modern accessory for everyday use.',
    longDescription: 'Keep your toothbrush neatly organized with our minimalist Toothbrush Slider Holder. Its slim sliding design provides convenient storage while keeping your bathroom counter clean and clutter-free. A practical, modern accessory for everyday use.',
    price: 250,
    pricePrefix: '',
    unitLabel: 'per piece',
    sizeSelectorLabel: 'NUMBER OF PIECES',
    category: 'home',
    categorySlug: 'home-decor',
    categorySlugs: ['home-decor'],
    subcategorySlugs: ['bathroom-utility', 'table-decor'],
    isCustomizable: false,
    dimensions: 'Countertop Scale',
    images: [
      '/images/products/toothbrush-slider-holder/primary.webp',
      '/images/products/toothbrush-slider-holder/gallery-01.webp',
    ],
    sizes: [
      { label: '1 Piece', dimensions: '₹250 / piece', price: 250 },
      { label: '2 Pieces', dimensions: '₹250 / piece · Pack of 2', price: 500 },
      { label: '3 Pieces', dimensions: '₹250 / piece · Pack of 3', price: 750 },
      { label: '4 Pieces', dimensions: '₹250 / piece · Pack of 4', price: 1000 },
    ],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Modern Black', slug: 'obsidian-matte' },
    ],
    available: true,
    madeToOrder: false,
    badge: 'NEW',
    details: {
      description: 'Features a minimalist sliding design with a slim, space-saving profile. Easy to place on a bathroom counter for simple access and storage. Produced with modern black finish via 3D printing.',
      shipping: 'Standard studio packaging. Delivery timing depends on destination.',
      care: 'Rinse with clean water or wipe with a soft damp cloth. Avoid harsh chemicals and high heat.',
      specifications: 'Product Type: Bathroom organizer · Mechanism: Sliding cover · Production: 3D printed product · Finish: Modern black',
    },
    colors: ['#181818'],
    relatedSlugs: ['personalized-name-sculpture', 'floating-figure-sculpture', 'heritage-nandi-sculpture'],
  },
  {
    id: 'prod_custom_name_board',
    slug: 'custom-name-board',
    name: 'Custom Name Board',
    categoryLabel: 'DESK & OFFICE NAME BOARDS',
    description: 'Custom 3D printed desk name boards with crisp raised lettering and a sturdy integrated stand.',
    longDescription: 'Personalised 3D printed desk name boards featuring crisp raised lettering, a clean dividing line, and a weighted stand base. Ideal for cabins, clinics, professionals, offices, reception desks, and thoughtful gifting. Starting from ₹499 for a 10-inch wide board.',
    price: 499,
    pricePrefix: 'From ',
    unitLabel: '10" wide',
    category: 'home',
    categorySlug: 'home-decor',
    categorySlugs: ['home-decor', 'gifts', 'custom-creations'],
    subcategorySlugs: ['table-decor', 'customized-decor', 'name-photo-gifts', 'personalized-gifts', 'personalized-designs'],
    isCustomizable: true,
    dimensions: '10 Inches Wide (~254 mm)',
    images: ['/images/products/custom-name-board.jpg'],
    hasModel: false,
    sizes: [],
    materials: [
      { label: 'PLA / PLA Pro+', slug: 'pla-pro-plus' },
      { label: 'Studio PETG', slug: 'petg' },
    ],
    finishes: [
      { label: 'Matte Black & White', slug: 'obsidian-matte' },
      { label: 'Chalk White', slug: 'chalk-white' },
    ],
    available: true,
    madeToOrder: true,
    badge: 'CUSTOM',
    details: {
      description: 'Custom-made with your name and optional designation or subtitle in crisp raised contrast lettering on a sturdy countertop stand. Starting from ₹499 for a 10-inch wide board.',
      shipping: 'Made to order. Final pricing depends on board width, custom text, and finishing options. Delivery time varies by order and destination.',
      care: 'Wipe gently with a soft dry or slightly damp cloth. Suitable for indoor desks and reception counters.',
      specifications: 'Starting Price: ₹499 (10 inches wide) · Production: 3D printed to order · Customisation: Name, designation & color options',
    },
    colors: ['#181818', '#ECEAE4'],
    relatedSlugs: ['personalized-name-sculpture', 'custom-portrait-sculpture', 'toothbrush-slider-holder'],
  },
];

const VERIFIED_MODELS = new Set([
  '/models/kala-final-print.glb',
  '/models/nandi-temple-sculpture.glb',
  '/models/personalized-name-sculpture.glb',
  '/models/nataraja-statement-sculpture.glb',
]);

export const PRODUCTS: Product[] = BASE_PRODUCTS.map((p) => {
  const effectiveModel = p.modelUrl || p.model;
  const isVerified = Boolean(effectiveModel && VERIFIED_MODELS.has(effectiveModel));

  const normalizedFinishes = (p.finishes || []).map((f: any) => {
    if (typeof f === 'string') {
      return {
        label: f,
        slug: f.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-'),
      };
    }
    return f;
  });

  const normalizedMaterials = (p.materials || []).map((m: any) => {
    if (typeof m === 'string') {
      return {
        label: m,
        slug: m.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-'),
      };
    }
    return m;
  });

  return {
    ...p,
    hasModel: isVerified,
    modelUrl: isVerified ? effectiveModel : undefined,
    model: isVerified ? effectiveModel : undefined,
    finishes: normalizedFinishes,
    materials: normalizedMaterials,
    color: p.color || p.colors[0],
    isMadeToOrder: p.isMadeToOrder !== undefined ? p.isMadeToOrder : p.madeToOrder,
    dimensions: p.dimensions || p.sizes[0]?.dimensions,
  };
});

export function getProduct(slugOrId: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slugOrId || p.id === slugOrId);
}

export function getProductsByCategory(categorySlug: string, subcategorySlug?: string): Product[] {
  return PRODUCTS.filter((p) => {
    const matchesCategory =
      p.categorySlug === categorySlug ||
      (p.categorySlugs && p.categorySlugs.includes(categorySlug)) ||
      p.category === categorySlug;

    if (!matchesCategory) return false;

    if (subcategorySlug && subcategorySlug !== 'ALL') {
      return Boolean(p.subcategorySlugs && p.subcategorySlugs.includes(subcategorySlug));
    }

    return true;
  });
}

export function getCategoryProductCount(categorySlug: string): number {
  return getProductsByCategory(categorySlug).length;
}

export function getCategorySubcategoryProductCount(categorySlug: string, subcategorySlug: string): number {
  return getProductsByCategory(categorySlug, subcategorySlug).length;
}

export function getFeaturedProducts(): Product[] {
  const featuredSlugs = [
    'custom-portrait-sculpture',
    'heritage-nandi-sculpture',
    'personalized-name-sculpture',
    'nataraja-statement-sculpture',
  ];
  return featuredSlugs
    .map((slug) => getProduct(slug))
    .filter((p): p is Product => p !== undefined);
}

export function getRelatedProducts(slugOrId: string): Product[] {
  const product = getProduct(slugOrId);
  if (!product) return [];
  return product.relatedSlugs
    .map((s) => getProduct(s))
    .filter((p): p is Product => p !== undefined);
}

export function searchProducts(query: string): Product[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.categoryLabel && p.categoryLabel.toLowerCase().includes(q)) ||
      (p.categorySlug && p.categorySlug.toLowerCase().includes(q)) ||
      (p.subcategorySlugs && p.subcategorySlugs.some((s) => s.toLowerCase().includes(q))) ||
      p.category.toLowerCase().includes(q)
  );
}
