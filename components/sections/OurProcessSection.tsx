'use client';

import { FileUp, Cpu, Printer, PackageCheck } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'SHARE YOUR IDEA',
    desc: 'Send your design, image, drawing or concept.',
    icon: FileUp,
  },
  {
    number: '02',
    title: 'DESIGN & DEVELOPMENT',
    desc: 'Our team prepares or optimises your 3D model.',
    icon: Cpu,
  },
  {
    number: '03',
    title: 'PRINT & MANUFACTURE',
    desc: 'We produce your component using suitable materials.',
    icon: Printer,
  },
  {
    number: '04',
    title: 'QUALITY CHECK & DELIVERY',
    desc: 'The finished product is inspected and dispatched.',
    icon: PackageCheck,
  },
];

export default function OurProcessSection() {
  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#FAF7F2] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
            WORKFLOW
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321] mb-4">
            How It Works.
          </h2>
          <p className="text-sm sm:text-base text-[#6F6B63]">
            A structured four-step process from initial sketch or CAD file to inspected physical delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-[#F5F0E8] rounded-3xl p-8 border border-[#E8DCCB] flex flex-col justify-between group hover:border-[#A58B70] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="text-3xl font-sans font-semibold text-[#D4C5B0] group-hover:text-[#A58B70] transition-colors">
                      {step.number}
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-[#E8DCCB] text-[#242321] flex items-center justify-center group-hover:bg-[#242321] group-hover:text-[#F5F0E8] transition-colors">
                      <Icon size={20} />
                    </div>
                  </div>
                  <h3 className="text-base font-mono font-semibold tracking-wider uppercase text-[#242321] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#6F6B63] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-[#E8DCCB] text-[10px] font-mono uppercase tracking-widest text-[#8C8275]">
                  Stage {step.number} of 04
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
