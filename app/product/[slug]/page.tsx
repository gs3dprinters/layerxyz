import { getProduct, getRelatedProducts, PRODUCTS } from '@/data/products';
import ProductClient from './ProductClient';
import { notFound } from 'next/navigation';
import { STUDIO_INFO } from '@/lib/config';

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const product = getProduct(resolvedParams.slug);
  if (!product) return { title: 'Product Not Found' };

  const primaryImage = product.images?.[0]
    ? `${STUDIO_INFO.siteUrl}${product.images[0]}`
    : undefined;

  return {
    title: `${product.name}`,
    description: product.description,
    alternates: {
      canonical: `${STUDIO_INFO.siteUrl}/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | LAYER XYZ`,
      description: product.description,
      url: `${STUDIO_INFO.siteUrl}/product/${product.slug}`,
      images: primaryImage ? [{ url: primaryImage, alt: product.name }] : undefined,
    },
  };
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
      />
      <ProductClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}
