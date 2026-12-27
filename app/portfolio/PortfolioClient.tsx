'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Factory } from 'lucide-react';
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
  isIndustrial?: boolean;
}

const INDUSTRIAL_HIGHLIGHTS: PortfolioEntry[] = [
  {
    title: 'Slotted Diffuser & Vent Component',
    category: 'Industrial Components',
    material: 'Matte Black FDM Polymer',
    description:
      'Tight-tolerance circular slotted louver/vent component photographed straight after fabrication for functional airflow use.',
    image: '/images/studio/industrial-vent-component.webp',
    href: '/manufacturing#enquiry-form',
    isIndustrial: true,
  },
  {
    title: 'CAD-Designed Knurled Custom Cap',
    category: 'Custom Manufacturing',
    material: 'Textured Multi-Colour PLA+',
    description:
      'Custom ergonomic grip-knurled enclosure cap featuring crisp flush inlaid lettering generated during the 3D print.',
    image: '/images/studio/prolet-custom-cap.webp',
    href: '/manufacturing#enquiry-form',
    isIndustrial: true,
  },
  {
    title: 'Large Sectional Prototype Assembly',
    category: 'Custom Manufacturing',
    material: 'Modular Segmented PLA+',
    description:
      'Oversized multi-section print illustrating clean alignment seams for parts exceeding standard single-plate dimensions.',
    image: '/images/studio/sectional-bust-production.webp',
    href: '/manufacturing#enquiry-form',
    isIndustrial: true,
  },
  {
    title: 'Sliding Utility Organizer (Batch Sample)',
    category: 'Industrial Components',
    material: 'Black Functional Polymer',
    description:
      'Two-piece interlocking sliding housing engineered for clean tolerances and repeatable small-batch production.',
    image: '/images/products/toothbrush-slider-holder/primary.webp',
    href: '/product/toothbrush-slider-holder',
    isIndustrial: true,
  },
];

const ENTRIES: PortfolioEntry[] = [
  {
    title: 'Family & Children Portrait Statue',
    category: 'Custom Statues',
    material: 'Multi-Colour PLA+ & Partner Painting',
    description:
      'Full-colour physical portrait sculpture crafted from customer reference photographs on an ornamental pedestal plinth.',
    image: '/images/products/kala-portrait-statue/primary.webp',
    href: '/product/kala-portrait-statue',
  },
  {
    title: 'Inscribed Desk Portrait Bust',
    category: 'Custom Statues',
    material: 'Single-Colour Studio Matte PLA+',
    description:
      'Expressive facial likeness digitally sculpted from photos with raised typography integrated directly into the base.',
    image: '/images/instagram/seenisamy-bust.webp',
    href: '/product/custom-portrait-sculpture',
  },
  {
    title: 'Custom Saree Heritage Bust',
    category: 'Custom Statues',
    material: 'Studio Matte PLA+',
    description:
      'Custom family tribute bust preserving natural facial detail, jewellery hints, and traditional saree draping on a carved plinth.',
    image: '/images/instagram/elder-woman-bust.webp',
    href: '/product/custom-portrait-sculpture',
  },
  {
    title: 'Sacred Lord Vishnu Lotus Statue',
    category: 'Religious Idols',
    material: 'Studio Matte PLA+',
    description:
      'Detailed devotional Lord Vishnu deity statue with sacred emblems and layered lotus pedestal.',
    image: '/images/instagram/lord-vishnu-statue.webp',
    href: '/categories/god-idols',
  },
  {
    title: 'Sacred Temple Nandi Sculpture',
    category: 'Religious Idols',
    material: 'Studio Matte PLA+',
    description:
      'Classical South Indian temple iconography featuring intricate neck bell garlands, saddle drape, and plinth.',
    image: '/images/products/heritage-nandi-sculpture/primary.webp',
    href: '/product/heritage-nandi-sculpture',
  },
  {
    title: 'Cosmic Nataraja Statement Sculpture',
    category: 'Religious Idols',
    material: 'Studio PLA+',
    description:
      'Detailed Chola-inspired cosmic dance sculpture with full flame circle geometry and lotus pedestal.',
    image: '/images/instagram/lord-nataraja-statue.webp',
    href: '/product/nataraja-statement-sculpture',
  },
  {
    title: 'Thalapathy Vijay Full-Body Figurine',
    category: 'Personalised Gifts',
    material: 'Matte Ivory Studio PLA+',
    description:
      'Full-body collectible character figurine standing in formal attire on an integrated bevelled display base.',
    image: '/images/instagram/vijay-figurine.webp',
    href: '/custom-statues',
  },
  {
    title: 'Floating Suspended Figure Sculpture',
    category: 'Personalised Gifts',
    material: 'High-Detail Studio PLA',
    description:
      'Gravity-defying suspended silhouette architectural sculpture for desks, bookshelves, and galleries.',
    image: '/images/instagram/floating-figure-sculpture.webp',
    href: '/categories/home-decor',
  },
  {
    title: 'Thalapathy Vijay Signature Bust',
    category: 'Personalised Gifts',
    material: 'Matte Ivory Studio PLA+',
    description:
      'Collectible portrait bust capturing signature hairstyle, tailoring, and iconic hand gesture.',
    image: '/images/instagram/vijay-bust.webp',
    href: '/categories/leaders-icons',
  },
  ...INDUSTRIAL_HIGHLIGHTS,
];

const FILTERS: PortfolioCategory[] = [
  'All',
  'Industrial Components',
  'Custom Manufacturing',
  'Custom Statues',
  'Religious Idols',
  'Personalised Gifts',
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
            ACTUAL PRODUCTION PHOTOGRAPHS
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#242321] mb-4">
            Studio &amp; Industrial Portfolio.
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">
            Genuine completed prints from LAYER XYZ — spanning bespoke custom statues, religious idols, functional mechanical components, and batch manufacturing prototypes.
          </p>
        </header>

        {/* Dedicated Industrial Portfolio Section */}
        <section className="mb-18 bg-[#242321] text-[#F5F0E8] rounded-3xl p-7 sm:p-10 border border-[#3B3833]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#3B3833]">
            <div>
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#A58B70] flex items-center gap-1.5 mb-2">
                <Factory size={13} />
                DEDICATED INDUSTRIAL SHOWCASE
              </span>
              <h2 className="text-2xl sm:text-3xl font-sans font-semibold text-white">
                Mechanical Parts, CAD Components &amp; Prototypes
              </h2>
            </div>
            <Link
              href="/manufacturing#enquiry-form"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5F0E8] text-[#242321] text-xs font-mono uppercase tracking-wider font-semibold hover:bg-[#E8DCCB] transition-colors self-start md:self-auto"
            >
              <span>Request Manufacturing Quote</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {INDUSTRIAL_HIGHLIGHTS.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group bg-[#2F2D2A] rounded-2xl overflow-hidden border border-[#3E3B36] hover:border-[#A58B70] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full bg-[#EDE5D8] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#242321]/90 text-[#E8DCCB] text-[9px] font-mono uppercase tracking-wider border border-[#A58B70]/30">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-mono text-[#A58B70] block mb-1">
                      {item.material}
                    </span>
                    <h3 className="text-sm font-sans font-semibold text-white mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#C8B89F] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Full Archive Filter Tabs */}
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

        {/* Complete Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {filtered.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group bg-[#FAF7F2] rounded-3xl overflow-hidden border border-[#E8DCCB] hover:border-[#A58B70] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-[#EDE5D8] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-contain object-center p-2 group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F5F0E8]/95 text-[10px] font-mono uppercase tracking-wider text-[#242321] border border-[#D4C5B0]">
                    {item.category}
                  </span>
                </div>
                <div className="p-6">
                  <span className="text-[11px] font-mono text-[#8C8275] block mb-1">
                    {item.material}
                  </span>
                  <h3 className="text-xl font-sans font-semibold text-[#242321] mb-2 group-hover:text-[#49392E] transition-colors">
                    {item.title}
                  </h3>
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
        <section className="bg-[#FAF7F2] rounded-3xl p-8 sm:p-12 border border-[#E8DCCB] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321] mb-2">
              Need a custom component or statue fabricated?
            </h3>
            <p className="text-sm text-[#6F6B63]">
              Send reference photographs or CAD files for studio evaluation from our Coimbatore team.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/manufacturing#enquiry-form"
              className="px-6 py-3.5 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors text-center"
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
