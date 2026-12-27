'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import ProductCard from '@/components/ui/ProductCard';

const VERIFIED_SHOWCASE_SLUGS = [
  'custom-portrait-sculpture',
  'heritage-nandi-sculpture',
  'kala-portrait-statue',
  'toothbrush-slider-holder',
  'personalized-name-sculpture',
  'custom-name-board',
  'nataraja-statement-sculpture',
  'lord-vishnu-lotus-statue',
  'thalapathy-vijay-figurine',
];

export default function FeaturedProductsSection() {
  const featured = VERIFIED_SHOWCASE_SLUGS.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#FAF7F2] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
              SELECTED EDITIONS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321]">
              Featured Products.
            </h2>
            <p className="text-sm sm:text-base text-[#6F6B63] mt-3 max-w-xl">
              Explore ready-to-order objects, personalised sculptures, and studio editions crafted to order in Coimbatore.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors self-start md:self-auto"
          >
            <span>Browse Full Catalogue</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
