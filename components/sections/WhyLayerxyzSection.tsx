'use client';

import { Wrench, Cpu, Layers, Palette, Sparkles, MessageCircle } from 'lucide-react';

const REASONS = [
  {
    title: 'Custom Manufacturing Solutions',
    desc: 'Flexible fabrication tailored around exact functional or aesthetic requirements rather than off-the-shelf limitations.',
    icon: Wrench,
  },
  {
    title: 'CAD-to-Product Services',
    desc: 'Support from initial reference photo, sketch, or engineering drawing all the way through 3D CAD modelling and printed part.',
    icon: Cpu,
  },
  {
    title: 'Bulk Production Capabilities',
    desc: 'Repeatable small-to-medium production runs without expensive injection-moulding setup costs.',
    icon: Layers,
  },
  {
    title: 'Multiple Material Options',
    desc: 'PLA, PLA+, PETG, and specialized materials selected according to strength, heat, and visual finish needs.',
    icon: Sparkles,
  },
  {
    title: 'Customised Product Development',
    desc: 'Designed and 3D printed in our Tiruppur studio, with specialist finishing partners for selected projects.',
    icon: Palette,
  },
  {
    title: 'Direct Customer Support',
    desc: 'Direct communication with our Tiruppur team via WhatsApp and email throughout design, printing, and dispatch.',
    icon: MessageCircle,
  },
];

export default function WhyLayerxyzSection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#FAF7F2] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-14 sm:mb-18">
          <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
            STUDIO CAPABILITIES
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321] mb-4">
            Why Choose Layer XYZ?
          </h2>
          <p className="text-sm sm:text-base text-[#6F6B63] leading-relaxed">
            Designed and 3D printed in our Tiruppur studio, with specialist finishing partners for selected projects — combining bespoke craftsmanship with reliable manufacturing for customers across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {REASONS.map((reason) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                className="bg-[#F5F0E8] rounded-3xl p-7 sm:p-8 border border-[#E8DCCB] hover:border-[#A58B70] transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#E8DCCB] flex items-center justify-center text-[#242321] mb-5">
                  <Icon size={20} />
                </div>
                <h3 className="text-lg font-sans font-semibold text-[#242321] mb-2">
                  {reason.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed">
                  {reason.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
