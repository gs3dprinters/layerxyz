'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Factory } from 'lucide-react';

export default function BusinessDivisionsSection() {
  return (
    <section className="py-20 sm:py-28 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
              TWO BUSINESS DIVISIONS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321]">
              Built for Creators &amp; Industry.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#6F6B63] max-w-md">
            Choose bespoke finished products crafted for individuals, or scalable 3D printing and CAD engineering for businesses.
          </p>
        </div>

        {/* Two Large Visual Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* CARD 1 — SHOP LAYER XYZ */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
            className="group bg-[#FAF7F2] rounded-3xl overflow-hidden border border-[#E8DCCB] hover:border-[#A58B70] hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE5D8]">
              <Image
                src="/images/products/heritage-nandi-sculpture/primary.webp"
                alt="Shop Layer XYZ custom sculptures, God idols, and personalised creations"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain object-center p-3 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/60 via-transparent to-transparent" />
              <div className="absolute top-5 left-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F0E8]/95 text-[#242321] text-[10px] font-mono uppercase tracking-widest font-semibold">
                  <Sparkles size={12} className="text-[#A58B70]" />
                  Consumer &amp; Custom Studio
                </span>
              </div>
              <div className="absolute bottom-5 left-6 right-6 text-[#F5F0E8]">
                <span className="text-xs font-mono uppercase tracking-widest opacity-80 block mb-1">
                  Division 01
                </span>
                <h3 className="text-2xl sm:text-3xl font-sans font-semibold tracking-tight">
                  SHOP LAYER XYZ
                </h3>
              </div>
            </div>

            <div className="p-7 sm:p-9 flex flex-col flex-grow justify-between gap-6">
              <p className="text-sm sm:text-base text-[#5A564E] leading-relaxed">
                Discover custom sculptures, God idols, personalised gifts, home décor and unique 3D-printed creations.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E8DCCB]">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors"
                >
                  <span>Explore Collections</span>
                  <ArrowRight size={14} />
                </Link>
                <Link
                  href="/custom-statues"
                  className="text-xs font-mono text-[#49392E] hover:text-[#242321] underline underline-offset-4"
                >
                  Custom Statues →
                </Link>
              </div>
            </div>
          </motion.div>

          {/* CARD 2 — LAYER XYZ MANUFACTURING */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="group bg-[#FAF7F2] rounded-3xl overflow-hidden border border-[#E8DCCB] hover:border-[#A58B70] hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE5D8]">
              <Image
                src="/images/studio/industrial-vent-component.webp"
                alt="Layer XYZ Manufacturing functional 3D printed components and enclosures"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain object-center p-3 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/75 via-[#242321]/15 to-transparent" />
              <div className="absolute top-5 left-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#242321]/90 border border-[#A58B70]/40 text-[#F5F0E8] text-[10px] font-mono uppercase tracking-widest font-semibold">
                  <Factory size={12} className="text-[#A58B70]" />
                  B2B &amp; Engineering
                </span>
              </div>
              <div className="absolute bottom-5 left-6 right-6 text-[#F5F0E8]">
                <span className="text-xs font-mono uppercase tracking-widest opacity-80 block mb-1">
                  Division 02
                </span>
                <h3 className="text-2xl sm:text-3xl font-sans font-semibold tracking-tight">
                  LAYER XYZ MANUFACTURING
                </h3>
              </div>
            </div>

            <div className="p-7 sm:p-9 flex flex-col flex-grow justify-between gap-6">
              <p className="text-sm sm:text-base text-[#5A564E] leading-relaxed">
                From CAD design to bulk production, we provide reliable 3D printing solutions for businesses, engineers and manufacturers.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E8DCCB]">
                <Link
                  href="/manufacturing"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors"
                >
                  <span>Explore Manufacturing</span>
                  <ArrowRight size={14} />
                </Link>
                <span className="text-xs font-mono text-[#6F6B63]">
                  From ₹5/gram · CAD &amp; Bulk
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
