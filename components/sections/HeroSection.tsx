'use client';

import { useCallback, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { ArrowRight, Box, Eye, Layers, Factory } from 'lucide-react';

const HeroSculpture = dynamic(() => import('@/3d/HeroSculpture'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center" role="status">
      <span className="w-6 h-6 rounded-full border-2 border-[#D4C5B0] border-t-[#242321] animate-spin" />
      <span className="sr-only">Loading 3D model</span>
    </div>
  ),
});

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [has3d, setHas3d] = useState(true);

  // Without 3D there is nothing to switch to, so show photos and hide the switch
  const showPhotosOnly = useCallback(() => {
    setHas3d(false);
    setViewMode('photo');
  }, []);

  const containerVariants = {
    hidden: { opacity: shouldReduceMotion ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: shouldReduceMotion ? 1 : 0, y: shouldReduceMotion ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <section className="min-h-[90vh] lg:min-h-[94vh] bg-[#F5F0E8] w-full flex flex-col lg:flex-row items-center justify-between px-6 sm:px-10 lg:px-16 pt-28 sm:pt-32 lg:pt-24 pb-12 overflow-hidden relative border-b border-[#E8DCCB]">
      {/* Subtle Sandstone Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E8DCCB]/45 rounded-full blur-3xl pointer-events-none" />

      {/* LEFT: Brand, Main Headline, Supporting Text, Two Prominent CTAs */}
      <div className="w-full lg:w-[48%] flex flex-col justify-center z-10 pt-2 pb-8 lg:pb-0">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-xl"
        >
          {/* Brand Eyebrow */}
          <motion.div variants={itemVariants} className="mb-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8DCCB]/70 border border-[#D4C5B0] text-[11px] font-mono tracking-[0.22em] uppercase text-[#49392E] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A58B70]" />
              LAYER XYZ · DESIGN &amp; MANUFACTURING INDIA
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-5xl sm:text-6xl lg:text-[4.65rem] font-sans font-semibold tracking-tight text-[#242321] leading-[0.98] mb-6"
          >
            Ideas.<br />
            Designed.<br />
            <span className="text-[#49392E]">Manufactured.</span>
          </motion.h1>

          {/* Supporting Copy */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg text-[#5A564E] mb-9 leading-relaxed font-normal max-w-lg"
          >
            From custom sculptures to precision-engineered components, we transform ideas into physical products through advanced 3D printing and manufacturing.
          </motion.p>

          {/* Two Prominent CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10"
          >
            <Link
              href="/shop"
              className="inline-flex justify-center items-center px-8 py-4 bg-[#242321] text-[#F5F0E8] font-medium hover:bg-[#49392E] transition-all rounded-full text-xs font-mono uppercase tracking-wider shadow-sm hover:shadow-md"
            >
              <span>Explore Our Products</span>
              <ArrowRight size={15} className="ml-2" />
            </Link>

            <Link
              href="/manufacturing"
              className="inline-flex justify-center items-center px-8 py-4 bg-white/75 text-[#242321] border border-[#242321] hover:bg-[#242321] hover:text-[#F5F0E8] transition-all rounded-full font-medium text-xs font-mono uppercase tracking-wider"
            >
              <Factory size={14} className="mr-2" />
              <span>Industrial Manufacturing</span>
            </Link>
          </motion.div>

          {/* Concise Dual Positioning Pillars */}
          <motion.div
            variants={itemVariants}
            className="pt-6 border-t border-[#E8DCCB] grid grid-cols-3 gap-4 text-left"
          >
            <div>
              <span className="block text-xs font-semibold text-[#242321]">Custom Sculptures</span>
              <span className="text-[11px] text-[#6F6B63] block">Portraits, Idols &amp; Gifts</span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-[#242321]">CAD to Production</span>
              <span className="text-[11px] text-[#6F6B63] block">Starting at ₹5/gram</span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-[#242321]">Coimbatore Studio</span>
              <span className="text-[11px] text-[#6F6B63] block">Pan-India Delivery</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* RIGHT: Interactive 3D Sculpture / Real Completed Print Visual Composition */}
      <div className="w-full lg:w-[50%] flex flex-col items-center justify-center relative mt-4 lg:mt-0">
        <div className="relative w-full max-w-xl aspect-square sm:aspect-[4/4.2] bg-[#EFE8DC]/60 rounded-3xl overflow-hidden border border-[#D4C5B0] shadow-xs flex items-center justify-center">
          {/* Interactive Mode Switch */}
          {has3d && (
            <div className="absolute top-4 right-4 z-20 flex items-center gap-1 bg-[#F5F0E8]/90 backdrop-blur-md p-1 rounded-full border border-[#D4C5B0] text-[10px] font-mono uppercase tracking-wider">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                  viewMode === '3d'
                    ? 'bg-[#242321] text-[#F5F0E8] font-semibold'
                    : 'text-[#6F6B63] hover:text-[#242321]'
                }`}
              >
                <Box size={12} />
                <span>3D View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                  viewMode === 'photo'
                    ? 'bg-[#242321] text-[#F5F0E8] font-semibold'
                    : 'text-[#6F6B63] hover:text-[#242321]'
                }`}
              >
                <Eye size={12} />
                <span>Real Prints</span>
              </button>
            </div>
          )}

          {viewMode === '3d' ? (
            <div className="w-full h-full relative">
              <HeroSculpture onUnavailable={showPhotosOnly} />
            </div>
          ) : (
            <div className="relative w-full h-full p-6 grid grid-cols-2 gap-3 bg-[#FAF7F2]">
              <div className="relative rounded-2xl overflow-hidden border border-[#E8DCCB] bg-[#EDE5D8]">
                <Image
                  src="/images/instagram/seenisamy-bust.webp"
                  alt="Custom 3D printed portrait sculpture with engraved nameplate created by Layer XYZ"
                  fill
                  priority
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-contain p-2"
                />
                <span className="absolute bottom-2 left-2 bg-[#242321]/85 text-[#F5F0E8] text-[9px] font-mono uppercase px-2 py-0.5 rounded-full">
                  Custom Sculpture
                </span>
              </div>
              <div className="grid grid-rows-2 gap-3">
                <div className="relative rounded-2xl overflow-hidden border border-[#E8DCCB] bg-[#EDE5D8]">
                  <Image
                    src="/images/instagram/lord-vishnu-statue.webp"
                    alt="3D printed Lord Vishnu deity idol on lotus pedestal by Layer XYZ"
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-contain p-2"
                  />
                  <span className="absolute bottom-2 left-2 bg-[#242321]/85 text-[#F5F0E8] text-[9px] font-mono uppercase px-2 py-0.5 rounded-full">
                    God Idols
                  </span>
                </div>
                <div className="relative rounded-2xl overflow-hidden border border-[#E8DCCB] bg-[#EDE5D8]">
                  <Image
                    src="/images/studio/industrial-vent-component.webp"
                    alt="Precision 3D printed industrial component fabricated at Layer XYZ"
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-contain p-2"
                  />
                  <span className="absolute bottom-2 left-2 bg-[#242321]/85 text-[#F5F0E8] text-[9px] font-mono uppercase px-2 py-0.5 rounded-full">
                    Engineering Part
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Subtle Studio Attribution */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none hidden sm:block">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 backdrop-blur-md border border-[#E8DCCB] text-[10px] font-mono tracking-widest uppercase text-[#242321]">
              <Layers size={11} className="text-[#A58B70]" />
              {viewMode === '3d' ? 'Drag to Rotate' : 'Real Studio Prints'}
            </span>
          </div>
        </div>

        {/* Bottom Caption Bar */}
        <div className="mt-4 flex items-center justify-between w-full max-w-xl text-[11px] font-mono text-[#6F6B63] px-2">
          <span>Custom Products &amp; Industrial 3D Printing</span>
          <Link
            href="/custom-statues"
            className="text-[#242321] font-semibold hover:text-[#A58B70] transition-colors flex items-center gap-1"
          >
            <span>Commission Custom Statue</span>
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}
