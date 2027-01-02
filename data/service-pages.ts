export interface ServiceLink {
  href: string;
  name: string;
  summary: string;
}

/** The service and price pages, which link to each other and appear on the home page */
export const SERVICE_LINKS: ServiceLink[] = [
  {
    href: '/3d-printing',
    name: '3D printing in Coimbatore',
    summary: 'Single parts, prototypes and batches in PLA, PETG and ABS, from ₹5 per gram.',
  },
  {
    href: '/industrial-design',
    name: 'Industrial design and CAD',
    summary: 'Turn a sketch, a sample or a broken part into a 3D model, a prototype and finished parts.',
  },
  {
    href: '/custom-statues',
    name: 'Custom statues from photos',
    summary: 'Portrait statues, couple statues and idols, from ₹5,499 for 10 inches.',
  },
  {
    href: '/3d-printing-tamil-nadu',
    name: '3D printing across Tamil Nadu',
    summary: 'Order on WhatsApp from any city and have it delivered.',
  },
  {
    href: '/3d-printing-cost',
    name: '3D printing cost guide',
    summary: 'Our rates per gram, worked examples, and what makes a print cost more or less.',
  },
  {
    href: '/tools',
    name: 'Free 3D printing tools',
    summary: 'View, check, split, hollow and convert 3D models in your browser.',
  },
];
