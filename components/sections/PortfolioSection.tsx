'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const PORTFOLIO_ITEMS = [
  {
    title: 'Custom Children & Family Portrait Statue',
    discipline: 'Custom Statues',
    image: '/images/products/kala-portrait-statue/primary.webp',
    href: '/product/kala-portrait-statue',
  },
  {
    title: 'Sacred Temple Nandi Sculpture',
    discipline: 'Religious Idols',
    image: '/images/products/heritage-nandi-sculpture/primary.webp',
    href: '/product/heritage-nandi-sculpture',
  },
  {
    title: 'Slotted Diffuser & Vent Component',
    discipline: 'Industrial Components',
    image: '/images/studio/industrial-vent-component.webp',
    href: '/manufacturing',
  },
  {
    title: 'Large Sectional Portrait Assembly',
    discipline: 'Mechanical & Large-Scale Prints',
    image: '/images/studio/sectional-bust-production.webp',
    href: '/portfolio',
  },
  {
    title: 'Custom Multi-Color Branded Cap (Prolet)',
    discipline: 'Custom Manufacturing Projects',
    image: '/images/studio/prolet-custom-cap.webp',
    href: '/manufacturing',
  },
  {
    title: 'Silk Gold & Multi-Color Figurines',
    discipline: 'Personalised Gifts',
    image: '/images/studio/gold-suit-figurine.webp',
    href: '/custom-statues',
  },
];

export default function PortfolioSection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
              SELECTED ARCHIVE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321]">
              Portfolio &amp; Studio Work.
            </h2>
            <p className="text-sm sm:text-base text-[#6F6B63] mt-3 max-w-xl">
              Actual completed works across bespoke portrait statues, Hindu deity idols, personalised gifts, and functional manufacturing parts.
            </p>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold hover:text-[#49392E] transition-colors pb-1 border-b border-[#242321] self-start md:self-auto"
          >
            <span>Explore Full Portfolio</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {PORTFOLIO_ITEMS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group relative rounded-3xl overflow-hidden bg-[#FAF7F2] border border-[#E8DCCB] hover:border-[#A58B70] transition-all"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE8DC]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/75 via-[#242321]/10 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-[#F5F0E8]">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#E8DCCB] block mb-1">
                    {item.discipline}
                  </span>
                  <h3 className="text-lg font-sans font-semibold leading-snug">
                    {item.title}
                  </h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
