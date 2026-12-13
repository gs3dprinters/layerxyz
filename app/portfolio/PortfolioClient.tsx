'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';

type PortfolioCategory =
  | 'All'
  | 'Custom Statues'
  | 'Religious Idols'
  | 'Industrial Components'
  | 'Personalised Gifts'
  | 'Custom Manufacturing';

interface PortfolioEntry {
  title: string;
  category: Exclude<PortfolioCategory, 'All'>;
  material: string;
  description: string;
  image: string;
  href: string;
}

const ENTRIES: PortfolioEntry[] = [
  {
    title: 'Kala Custom Children Portrait Statue',
    category: 'Custom Statues',
    material: 'Multi-colour & Hand-Finished PLA+',
    description:
      'Full-colour physical portrait sculpture crafted from a customer photograph on an ornamental pediment plinth.',
    image: '/images/products/kala-portrait-statue/primary.webp',
    href: '/product/kala-portrait-statue',
  },
  {
    title: 'Heritage Bust Portrait Commission (Seenisamy)',
    category: 'Custom Statues',
    material: 'Studio Matte PLA+ on Inscribed Base',
    description:
      'Expressive facial likeness digitally sculpted from photos with raised typography engraved directly into the pedestal.',
    image: '/images/products/custom-portrait-sculpture/gallery-02.webp',
    href: '/product/custom-portrait-sculpture',
  },
  {
    title: 'Painted Elder Family Tribute Bust',
    category: 'Custom Statues',
    material: 'Hand-Painted Studio Finish',
    description:
      'Polychrome custom family portrait bust preserving natural facial detail and traditional saree draping.',
    image: '/images/products/custom-portrait-sculpture/primary.webp',
    href: '/product/custom-portrait-sculpture',
  },
  {
    title: 'Sacred Temple Nandi Sculpture',
    category: 'Religious Idols',
    material: 'Chalk Matte & Bronze-Ready PLA+',
    description:
      'South Indian temple iconography featuring intricate neck bell garlands, saddle drape, and balanced rectangular plinth.',
    image: '/images/products/heritage-nandi-sculpture/primary.webp',
    href: '/product/heritage-nandi-sculpture',
  },
  {
    title: 'Cosmic Nataraja Statement Sculpture',
    category: 'Religious Idols',
    material: 'Studio PLA Pro+',
    description:
      'Detailed Chola-inspired cosmic dance sculpture with full flame circle geometry and lotus pedestal.',
    image: '/images/products/nataraja-statement-sculpture.jpg',
    href: '/product/nataraja-statement-sculpture',
  },
  {
    title: 'Slotted Diffuser & Vent Component',
    category: 'Industrial Components',
    material: 'Functional Black Polymer',
    description:
      'Tight-tolerance circular slotted louver/vent part fabricated for functional hardware integration.',
    image: '/images/studio/industrial-vent-component.webp',
    href: '/manufacturing',
  },
  {
    title: 'Prolet Knurled Custom Branded Cap',
    category: 'Custom Manufacturing',
    material: 'Textured Multi-Color PLA+',
    description:
      'Custom grip-knurled enclosure cap featuring crisp flush multi-material inlaid brand lettering.',
    image: '/images/studio/prolet-custom-cap.webp',
    href: '/manufacturing',
  },
  {
    title: 'Large-Scale Sectional Bust & Full Statue',
    category: 'Custom Manufacturing',
    material: 'Segmented Studio Assembly',
    description:
      'Oversized multi-section portrait bust engineered with clean alignment seams beside a full-figure standing leader sculpture.',
    image: '/images/studio/sectional-bust-production.webp',
    href: '/manufacturing',
  },
  {
    title: 'Silk Gold Standing Portrait Figurine',
    category: 'Personalised Gifts',
    material: 'Silk Gold Studio PLA',
    description:
      'Trophy-grade metallic sheen portrait figurine standing on an integrated bevelled display base.',
    image: '/images/studio/gold-suit-figurine.webp',
    href: '/custom-statues',
  },
  {
    title: 'Multi-Color Custom Avatar Miniature',
    category: 'Personalised Gifts',
    material: 'Multi-Color Direct Print',
    description:
      'Stylised custom personal character miniature produced cleanly in multi-colour filament.',
    image: '/images/studio/multicolor-avatar-figurine.webp',
    href: '/custom-statues',
  },
  {
    title: 'Toothbrush Slider Holder (Matte Black)',
    category: 'Custom Manufacturing',
    material: '3D Printed Utility Organizer',
    description:
      'Slim space-saving sliding bathroom organizer engineered for clean everyday countertop storage.',
    image: '/images/products/toothbrush-slider-holder/primary.webp',
    href: '/product/toothbrush-slider-holder',
  },
];

const FILTERS: PortfolioCategory[] = [
  'All',
  'Custom Statues',
  'Religious Idols',
  'Industrial Components',
  'Personalised Gifts',
  'Custom Manufacturing',
];

export default function PortfolioClient() {
  const [activeFilter, setActiveFilter] = useState<PortfolioCategory>('All');

  const filtered =
    activeFilter === 'All'
      ? ENTRIES
      : ENTRIES.filter((entry) => entry.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-6 sm:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 sm:mb-16 max-w-3xl">
          <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
            VERIFIED FABRICATION ARCHIVE
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#242321] mb-4">
            Studio Portfolio.
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">
            Genuine completed prints from our studio — spanning custom human statues, deity idols, industrial prototypes, and branded custom manufacturing parts.
          </p>
        </header>

        {/* Category Filter Tabs */}
        <div className="flex overflow-x-auto gap-2 pb-6 mb-10 border-b border-[#E8DCCB] hide-scrollbar">
          {FILTERS.map((cat) => {
            const isActive = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-[#242321] text-[#F5F0E8]'
                    : 'bg-[#FAF7F2] text-[#242321] border border-[#E8DCCB] hover:border-[#A58B70]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {filtered.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group bg-[#FAF7F2] rounded-3xl overflow-hidden border border-[#E8DCCB] hover:border-[#A58B70] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-[#EFE8DC] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F5F0E8]/95 text-[10px] font-mono uppercase tracking-wider text-[#242321] border border-[#D4C5B0]">
                    {item.category}
                  </span>
                </div>
                <div className="p-6">
                  <span className="text-[11px] font-mono text-[#8C8275] block mb-1">
                    {item.material}
                  </span>
                  <h2 className="text-xl font-sans font-semibold text-[#242321] mb-2 group-hover:text-[#49392E] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-[#E8DCCB] flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#242321]">
                <span>Explore Project</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <section className="bg-[#242321] text-[#F5F0E8] rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-sans font-semibold mb-2">
              Want to fabricate a custom statue or industrial part?
            </h3>
            <p className="text-sm text-[#D4C5B0]">
              Send us reference photos or CAD files for direct assessment from our Tiruppur team.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/manufacturing#enquiry-form"
              className="px-6 py-3.5 rounded-full bg-[#F5F0E8] text-[#242321] text-xs font-mono uppercase tracking-wider hover:bg-[#E8DCCB] transition-colors text-center"
            >
              Manufacturing Quote
            </Link>
            <a
              href={getWhatsAppUrl('Hi LAYER XYZ, I viewed your portfolio and want to start a project.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors"
            >
              <MessageCircle size={15} />
              <span>WhatsApp Studio</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
