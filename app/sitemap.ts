import { MetadataRoute } from 'next';
import { PRODUCTS } from '@/data/products';
import { COLLECTIONS } from '@/data/collections';
import { CATEGORIES } from '@/data/categories';
import { PROJECTS } from '@/data/projects';
import { STUDIO_INFO } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = STUDIO_INFO.siteUrl;

  const staticRoutes = [
    '',
    '/shop',
    '/manufacturing',
    '/portfolio',
    '/custom-statues',
    '/categories',
    '/3d-printing',
    '/instant-quote',
    '/tools',
    '/tools/stl-splitter',
    '/tools/stl-hollower',
    '/tools/stl-viewer',
    '/tools/3mf-to-stl',
    '/tools/stl-compressor',
    '/tools/printability-checker',
    '/tools/stl-measure',
    '/tools/stl-to-step',
    '/tools/lithophane-generator',
    '/tools/stl-merger',
    '/tools/filament-calculator',
    '/tools/infill-calculator',
    '/custom',
    '/collections',
    '/3d-studio',
    '/about',
    '/work',
    '/cart',
    '/contact',
    '/faq',
    '/shipping',
    '/returns',
    '/privacy',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority:
      route === ''
        ? 1
        : route === '/manufacturing' || route === '/custom-statues' || route === '/shop'
        ? 0.95
        : 0.8,
  }));

  const productRoutes = PRODUCTS.map((product) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const collectionRoutes = COLLECTIONS.map((collection) => ({
    url: `${baseUrl}/collections/${collection.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const categoryRoutes = CATEGORIES.map((category) => ({
    url: `${baseUrl}/categories/${category.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }));

  const projectRoutes = PROJECTS.map((project) => ({
    url: `${baseUrl}/work/${project.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...productRoutes,
    ...categoryRoutes,
    ...collectionRoutes,
    ...projectRoutes,
  ];
}
