'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

interface CategoryTile {
  slug: string;
  displayName: string;
  subtitle: string;
  image: string;
}

const HOMEPAGE_CATEGORY_TILES: CategoryTile[] = [
  {
    slug: 'gifts',
    displayName: 'Custom Gifts',
    subtitle: 'Personalised names, photo sculptures & meaningful keepsakes.',
    image: '/images/products/kala-portrait-statue/primary.webp',
  },
  {
    slug: 'god-idols',
    displayName: 'God Idols',
    subtitle: 'Sacred deity sculptures crafted with traditional proportions.',
    image: '/images/products/heritage-nandi-sculpture/primary.webp',
  },
  {
    slug: 'leaders-icons',
    displayName: 'Tamil Leaders & Icons',
    subtitle: 'Portrait busts and commemorative figures of historic icons.',
    image: '/images/studio/sectional-bust-production.webp',
  },
  {
    slug: 'home-decor',
    displayName: 'Home Décor',
    subtitle: 'Architectural organizers, display pieces & interior accents.',
    image: '/images/products/toothbrush-slider-holder/primary.webp',
  },
  {
    slug: 'toys-figurines',
    displayName: 'Toys & Figurines',
    subtitle: 'Custom character figures, avatars & display collectibles.',
    image: '/images/studio/multicolor-avatar-figurine.webp',
  },
  {
    slug: 'awards-trophies',
    displayName: 'Awards & Trophies',
    subtitle: 'Bespoke recognition trophies and event mementos.',
    image: '/images/studio/gold-suit-figurine.webp',
  },
  {
    slug: 'custom-creations',
    displayName: 'Custom Creations',
    subtitle: 'Turn your reference sketch, photo, or CAD idea into reality.',
    image: '/images/products/custom-portrait-sculpture/primary.webp',
  },
];

export default function ShopByCategorySection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
              CURATED CATALOGUE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321]">
              Shop by Category.
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#242321] hover:text-[#49392E] transition-colors pb-1 border-b border-[#242321] self-start md:self-auto"
          >
            <span>View All Categories</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Elegant Image-Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOMEPAGE_CATEGORY_TILES.map((cat, idx) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className={`group relative rounded-3xl overflow-hidden bg-[#FAF7F2] border border-[#E8DCCB] hover:border-[#A58B70] hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
                idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div
                className={`relative w-full overflow-hidden bg-[#EDE5D8] ${
                  idx === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'
                }`}
              >
                <Image
                  src={cat.image}
                  alt={cat.displayName}
                  fill
                  sizes={idx === 0 ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 1024px) 50vw, 25vw'}
                  className="object-contain object-center p-2 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/70 via-[#242321]/10 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-[#F5F0E8]">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest opacity-80 block mb-0.5">
                      0{idx + 1}
                    </span>
                    <h3 className="text-xl font-sans font-semibold tracking-tight">
                      {cat.displayName}
                    </h3>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-[#F5F0E8] text-[#242321] flex items-center justify-center transform group-hover:translate-x-1 transition-transform">
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>

              <div className="p-5">
                <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed line-clamp-2">
                  {cat.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
