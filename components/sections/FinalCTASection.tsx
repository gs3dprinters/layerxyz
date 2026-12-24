'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';

export default function FinalCTASection() {
  const shouldReduceMotion = useReducedMotion();

  const whatsappHref = getWhatsAppUrl(
    'Hi LAYER XYZ, I have a project idea and would like to discuss custom fabrication or 3D printing.'
  );

  return (
    <section className="bg-[#F5F0E8] py-28 sm:py-36 px-6 sm:px-10 lg:px-16 flex items-center justify-center text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#E8DCCB]/60 via-[#F5F0E8] to-[#F5F0E8] pointer-events-none" />

      <motion.div
        initial={{ opacity: shouldReduceMotion ? 1 : 0, y: shouldReduceMotion ? 0 : 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] as const }}
        className="max-w-4xl w-full relative z-10"
      >
        <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-4 font-medium">
          LAYER XYZ STUDIO &amp; MANUFACTURING
        </span>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#242321] leading-[1.05] mb-6">
          Have an Idea? Let&apos;s Make It Real.
        </h2>
        <p className="text-base sm:text-lg text-[#5A564E] max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Whether it&apos;s a personalised creation or an industrial manufacturing requirement, we&apos;re ready to bring your ideas to life.
        </p>

        {/* Two Requested Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/custom"
            className="inline-flex justify-center items-center gap-2 px-8 py-4 bg-[#242321] text-[#F5F0E8] font-medium hover:bg-[#49392E] transition-all rounded-full text-xs font-mono uppercase tracking-wider shadow-sm w-full sm:w-auto"
          >
            <span>Start a Project</span>
            <ArrowRight size={14} />
          </Link>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex justify-center items-center gap-2 px-8 py-4 bg-[#25D366] text-white hover:bg-[#20ba59] transition-all rounded-full font-medium text-xs font-mono uppercase tracking-wider shadow-sm w-full sm:w-auto"
          >
            <MessageCircle size={15} />
            <span>Contact on WhatsApp</span>
          </a>
        </div>

        <div className="mt-10 text-xs font-mono text-[#8C8275]">
          Coimbatore, Tamil Nadu, India · Custom Statues &amp; Industrial 3D Printing
        </div>
      </motion.div>
    </section>
  );
}
