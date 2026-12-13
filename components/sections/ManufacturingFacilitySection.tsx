'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { STUDIO_INFO } from '@/lib/config';

const FACILITY_SHOWCASE = [
  {
    title: 'Multi-Section Large-Scale Fabrication',
    caption: 'Precision dovetail & sectional 3D printing allowing sculptures and housings beyond standard build-plate sizes.',
    image: '/images/studio/sectional-bust-production.webp',
    tag: 'Large-Scale Assembly',
  },
  {
    title: 'Functional Component Manufacturing',
    caption: 'Tight-tolerance mechanical parts, slotted vents, and brackets produced for practical end-use applications.',
    image: '/images/studio/industrial-vent-component.webp',
    tag: 'Mechanical Precision',
  },
  {
    title: 'Textured Surfaces & Custom Branding',
    caption: 'Integrated multi-color typography and textured knurled grips for branded lids, caps, and batch enclosures.',
    image: '/images/studio/prolet-custom-cap.webp',
    tag: 'Batch Enclosures',
  },
];

export default function ManufacturingFacilitySection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
              IN-HOUSE TIRUPPUR OPERATIONS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321]">
              Our Manufacturing Facility.
            </h2>
            <p className="text-sm sm:text-base text-[#6F6B63] mt-3 leading-relaxed">
              Genuine production outputs from our studio in Tiruppur, Tamil Nadu — spanning functional prototypes, sectional large-format assemblies, multi-colour prints, and small-batch manufacturing.
            </p>
          </div>
          <Link
            href="/manufacturing"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold hover:text-[#49392E] transition-colors pb-1 border-b border-[#242321] self-start lg:self-auto"
          >
            <span>Explore Capabilities</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Genuine Production Output Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-14">
          {FACILITY_SHOWCASE.map((item) => (
            <div
              key={item.title}
              className="group bg-[#FAF7F2] rounded-3xl overflow-hidden border border-[#E8DCCB] hover:border-[#A58B70] transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] w-full bg-[#EFE8DC] overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F5F0E8]/95 text-[10px] font-mono uppercase tracking-wider text-[#242321] border border-[#D4C5B0]">
                  {item.tag}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-sans font-semibold text-[#242321] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed">
                  {item.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Supported Materials Strip */}
        <div className="bg-[#FAF7F2] rounded-3xl p-7 sm:p-10 border border-[#E8DCCB]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E8DCCB]">
            <div className="flex items-center gap-2.5">
              <Layers size={18} className="text-[#A58B70]" />
              <h3 className="text-lg font-sans font-semibold text-[#242321]">
                Production Materials Available
              </h3>
            </div>
            <span className="text-xs font-mono text-[#6F6B63]">
              Custom finishes &amp; material selection guided per project
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STUDIO_INFO.materialsSupported.map((mat) => (
              <div key={mat.name} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#A58B70] flex-shrink-0" />
                  <span className="text-sm font-semibold text-[#242321]">{mat.name}</span>
                </div>
                <p className="text-xs text-[#6F6B63] leading-relaxed pl-6">
                  {mat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
