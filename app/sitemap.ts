import type { MetadataRoute } from 'next';
import { CATEGORIES } from '@/data/categories';
import { COLLECTIONS } from '@/data/collections';
import { PRODUCTS } from '@/data/products';
import { FREE_TOOLS } from '@/data/tools';
import { STUDIO_INFO } from '@/lib/config';

/** Every page that should appear in search. New tools are added to data/tools.ts and follow from there. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    '/3d-printing',
    '/3d-printing-tamil-nadu',
    '/3d-printing-cost',
    '/industrial-design',
    '/manufacturing',
    '/custom-statues',
    '/shop',
    '/tools',
    ...FREE_TOOLS.map((tool) => tool.href),
    '/portfolio',
    '/custom',
    '/3d-studio',
    '/categories',
    ...CATEGORIES.map((category) => `/categories/${category.slug}`),
    ...PRODUCTS.map((product) => `/product/${product.slug}`),
    '/collections',
    // The custom collection only forwards to /custom
    ...COLLECTIONS.filter(({ slug }) => slug !== 'custom').map((collection) => `/collections/${collection.slug}`),
    '/about',
    '/contact',
    '/faq',
    '/shipping',
    '/returns',
    '/privacy',
  ];
  return Array.from(new Set(paths), (path) => ({ url: `${STUDIO_INFO.siteUrl}${path}` }));
}
