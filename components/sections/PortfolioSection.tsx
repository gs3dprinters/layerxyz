'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Factory } from 'lucide-react';

const CREATIVE_PORTFOLIO = [
  {
    title: 'Family & Children Custom Portrait Statue',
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
    title: 'Silk Gold Standing Portrait Figurine',
    discipline: 'Personalised Gifts',
    image: '/images/studio/gold-suit-figurine.webp',
    href: '/custom-statues',
  },
];

const INDUSTRIAL_PORTFOLIO = [
  {
    title: 'Slotted Vent & Diffuser Component',
    category: 'Functional Mechanical Part',
    material: 'Matte Black FDM Polymer',
    desc: 'Actual printed circular slotted grid component fabricated with tight dimensional spacing for functional airflow applications.',
    image: '/images/studio/industrial-vent-component.webp',
    href: '/manufacturing#enquiry-form',
  },
  {
    title: 'Knurled Branded Cap (Custom Inlay)',
    category: 'CAD-Designed Component',
    material: 'Textured Multi-Colour PLA+',
    desc: 'Parametrically modelled grip-knurled enclosure cap with flush inlaid brand lettering directly during the 3D print.',
    image: '/images/studio/prolet-custom-cap.webp',
    href: '/manufacturing#enquiry-form',
  },
  {
    title: 'Modular Sectional Large-Format Print',
    category: 'Industrial Prototype',
    material: 'Multi-Section PLA Assembly',
    desc: 'Oversized multi-part segmented assembly demonstrating structural sectioning for pieces exceeding single-plate dimensions.',
    image: '/images/studio/sectional-bust-production.webp',
    href: '/manufacturing#enquiry-form',
  },
  {
    title: 'Toothbrush Slider Holder',
    category: 'Batch Manufacturing Sample',
    material: 'Durable Black Polymer',
    desc: 'Two-piece sliding holder designed for repeatable small-batch production and consistent fit. Also available in our shop.',
    image: '/images/products/toothbrush-slider-holder/primary.webp',
    href: '/product/toothbrush-slider-holder',
  },
];

export default function PortfolioSection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        {/* Main Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
              SELECTED ARCHIVE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321]">
              Portfolio &amp; Studio Work.
            </h2>
            <p className="text-sm sm:text-base text-[#6F6B63] mt-3 max-w-xl">
              Actual production photographs spanning bespoke portrait sculptures, religious idols, and functional manufacturing parts.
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

        {/* Sculptures & Personalised Work */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-7 mb-16">
          {CREATIVE_PORTFOLIO.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group relative rounded-3xl overflow-hidden bg-[#FAF7F2] border border-[#E8DCCB] hover:border-[#A58B70] transition-all"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE5D8]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-contain object-center p-2 group-hover:scale-105 transition-transform duration-700"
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

        {/* Dedicated Industrial Manufacturing Portfolio Block */}
        <div className="bg-[#FAF7F2] rounded-3xl p-7 sm:p-10 border border-[#E8DCCB]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E8DCCB]">
            <div>
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#8C8275] flex items-center gap-1.5 mb-2">
                <Factory size={13} className="text-[#A58B70]" />
                INDUSTRIAL &amp; FUNCTIONAL 3D PRINTING
              </span>
              <h3 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321]">
                Industrial Manufacturing Portfolio
              </h3>
            </div>
            <Link
              href="/manufacturing"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold hover:text-[#49392E]"
            >
              <span>Request Manufacturing Quote</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {INDUSTRIAL_PORTFOLIO.map((part) => (
              <Link
                key={part.title}
                href={part.href}
                className="group bg-[#F5F0E8] rounded-2xl overflow-hidden border border-[#E8DCCB] hover:border-[#A58B70] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full bg-[#EDE5D8] overflow-hidden">
                    <Image
                      src={part.image}
                      alt={part.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-contain object-center p-2 group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#242321]/85 text-[#F5F0E8] text-[9px] font-mono uppercase tracking-wider">
                      {part.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-mono text-[#8C8275] block mb-1">
                      {part.material}
                    </span>
                    <h4 className="text-sm font-sans font-semibold text-[#242321] mb-1.5 group-hover:text-[#49392E]">
                      {part.title}
                    </h4>
                    <p className="text-xs text-[#6F6B63] leading-relaxed">
                      {part.desc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
