import { getProduct, getRelatedProducts, PRODUCTS } from '@/data/products';
import ProductClient from './ProductClient';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { STUDIO_INFO } from '@/lib/config';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { formatProductPrice } from '@/lib/utils';

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const product = getProduct(resolvedParams.slug);
  if (!product) return { title: 'Product Not Found' };

  const price = product.price > 0 ? ` ${formatProductPrice(product)}.` : '';
  return pageMetadata({
    title: product.name,
    description: `${product.description}${price} Made to order in Coimbatore and delivered across India.`,
    path: `/product/${product.slug}`,
    image: product.images?.[0],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const product = getProduct(resolvedParams.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(product.id);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.longDescription || product.description,
    image: (product.images || []).map((img) => `${STUDIO_INFO.siteUrl}${img}`),
    brand: {
      '@type': 'Brand',
      name: 'LAYER XYZ',
    },
    offers: product.price > 0 ? {
      '@type': 'Offer',
      url: `${STUDIO_INFO.siteUrl}/product/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      availability: product.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    } : undefined,
  };

  return (
    <>
      <JsonLd
        data={[
          productJsonLd,
          breadcrumbJsonLd([
            { name: 'Home', path: '' },
            { name: 'Shop', path: '/shop' },
            { name: product.name, path: `/product/${product.slug}` },
          ]),
        ]}
      />
      <ProductClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}
