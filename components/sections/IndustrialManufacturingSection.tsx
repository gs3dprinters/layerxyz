'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Layers, Cpu, Wrench, Box, Package, ShieldAlert } from 'lucide-react';
import { STUDIO_INFO } from '@/lib/config';
import { ENGINEERING_EXAMPLES } from '@/data/engineeringSources';

const MANUFACTURING_SERVICES = [
  {
    title: 'Bulk 3D Printing',
    desc: 'Consistent multi-unit batch production without expensive tooling costs.',
    icon: Layers,
  },
  {
    title: 'Industrial Components',
    desc: 'End-use brackets, housings, ducts, and custom factory fixtures.',
    icon: Wrench,
  },
  {
    title: 'CAD Design & 3D Modelling',
    desc: 'Converting sketches, technical drawings, or physical samples into CAD.',
    icon: Box,
  },
  {
    title: 'Rapid Prototyping',
    desc: 'Fast iterative prints to validate form, ergonomic fit, and assemblies.',
    icon: Cpu,
  },
  {
    title: 'Custom Enclosures',
    desc: 'Tailored electronics housings, branded covers, and product casings.',
    icon: Package,
  },
  {
    title: 'Functional Mechanical Parts',
    desc: 'Engineered PETG and tough PLA+ parts built for real-world load.',
    icon: Wrench,
  },
];

export default function IndustrialManufacturingSection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#242321] text-[#F5F0E8] border-b border-[#33312E]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* LEFT COLUMN: Headline, Pricing Callout & Visual Evidence */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#A58B70] block mb-3 font-medium">
                INDUSTRIAL 3D PRINTING &amp; B2B
              </span>
              <h2 className="text-4xl sm:text-5xl font-sans font-semibold tracking-tight text-white leading-[1.06] mb-5">
                Manufacturing Without Limits.
              </h2>
              <p className="text-base text-[#D4C5B0] leading-relaxed">
                From a single prototype to large-scale production, Layer XYZ helps businesses turn digital designs into functional physical components.
              </p>
            </div>

            {/* Highlighted Rate Card */}
            <div className="p-6 sm:p-7 rounded-3xl bg-[#2F2D2A] border border-[#A58B70]/40 space-y-3">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#A58B70] block">
                TRANSPARENT PRODUCTION BENCHMARK
              </span>
              <div className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-white">
                {STUDIO_INFO.manufacturingPricing.startingLabel}
              </div>
              <p className="text-xs text-[#C8B89F] leading-relaxed flex items-start gap-2 pt-1">
                <ShieldAlert size={14} className="mt-0.5 flex-shrink-0 text-[#A58B70]" />
                <span>
                  {STUDIO_INFO.manufacturingPricing.disclaimer}
                </span>
              </p>
            </div>

            {/* Real Printed Industrial Examples */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden border border-[#3C3934] bg-[#EDE5D8]">
                <Image
                  src="/images/studio/industrial-vent-component.webp"
                  alt="Custom 3D printed slotted industrial vent component"
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-contain p-2"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 to-transparent">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#F5F0E8]">
                    Slotted Component Print
                  </span>
                </div>
              </div>
              <div className="relative aspect-square rounded-2xl overflow-hidden border border-[#3C3934] bg-[#EDE5D8]">
                <Image
                  src="/images/studio/prolet-custom-cap.webp"
                  alt="Custom multi-color branded Prolet 3D printed cap"
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-contain p-2"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 to-transparent">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#F5F0E8]">
                    Custom Branded Enclosure
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: 6 Service Grid + Main Quote CTA */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
              {MANUFACTURING_SERVICES.map((service) => {
                const Icon = service.icon;
                return (
                  <div
                    key={service.title}
                    className="p-6 rounded-2xl bg-[#2D2B28] border border-[#3E3B36] hover:border-[#A58B70]/60 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#3B3833] text-[#E8DCCB] flex items-center justify-center mb-4">
                      <Icon size={18} />
                    </div>
                    <h3 className="text-base font-sans font-semibold text-white mb-1.5">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#B8B2A6] leading-relaxed">
                      {service.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="p-7 rounded-3xl bg-[#F5F0E8] text-[#242321] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h4 className="text-lg font-sans font-semibold mb-1">
                  Have STL, STEP, STP, OBJ, or 3MF files?
                </h4>
                <p className="text-xs sm:text-sm text-[#6F6B63]">
                  Submit CAD files or engineering drawings confidentially for manual review and quotation.
                </p>
              </div>
              <Link
                href="/manufacturing#enquiry-form"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors whitespace-nowrap shadow-sm"
              >
                <span>Request a Manufacturing Quote</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Open-license engineering application examples (clearly labeled as illustrative references) */}
        <div className="mt-16 pt-12 border-t border-[#383530]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#A58B70] block mb-2">
                ILLUSTRATIVE REFERENCE APPLICATIONS
              </span>
              <h3 className="text-xl sm:text-2xl font-sans font-semibold text-white">
                Examples of 3D-Printed Engineering Parts
              </h3>
            </div>
            <Link
              href="/manufacturing#applications"
              className="text-xs font-mono uppercase tracking-wider text-[#D4C5B0] hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <span>View Gallery &amp; Credits</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ENGINEERING_EXAMPLES.map((item) => (
              <div
                key={item.id}
                className="group rounded-2xl overflow-hidden bg-[#2D2B28] border border-[#3E3B36] hover:border-[#A58B70]/60 transition-colors flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1F1E1C]">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#A58B70] block mb-1">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-sans font-semibold text-white mb-1">
                      {item.title}
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono text-[#9A9488] mt-2 block">
                    Reference · {item.license}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-[#9A9488]">
            These four photos are Creative Commons-licensed MakerWorld reference prints illustrating what FDM 3D printing can produce — not past Layer XYZ client orders.{' '}
            <Link href="/manufacturing#applications" className="underline underline-offset-2 text-[#D4C5B0] hover:text-white">
              View MakerWorld credits
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
