'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, HelpCircle, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';
import { STUDIO_INFO } from '@/lib/config';

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: 'Can I order a completely customised statue?',
    a: 'Yes! We create bespoke statues, figurines, and deity idols from customer photographs, sketches, or reference concepts. Our 3D sculptors digitally model your subject, send preview renders for your confirmation, and then 3D print and hand-finish the piece.',
  },
  {
    q: 'Can I provide my own STL or 3MF file?',
    a: 'Absolutely. If you already have a 3D model in .STL, .3MF, .STEP, .STP, or .OBJ format, you can send it to us on WhatsApp. For .STL, .3MF and .OBJ files you can also see the price straight away on our Instant Price page. We will inspect the mesh geometry, verify printability, and provide a direct quote.',
  },
  {
    q: 'Do you provide painting and finishing?',
    a: 'Yes. We offer single-colour studio matte finishes as well as custom painting and finishing, completed with specialist finishing partners for selected projects.',
  },
  {
    q: 'What materials do you support?',
    a: 'Our primary production materials are PLA, PLA+ (for custom statues, gifts, and display objects), PETG (for durable functional components and enclosures) and ABS (for tough parts that need to handle more heat). Additional FDM materials can be evaluated upon request.',
  },
  {
    q: 'Can you manufacture products in bulk?',
    a: 'Yes. We handle single prototypes as well as flexible small and medium batch production runs for corporate gifts, trophies, product enclosures, and commercial parts.',
  },
  {
    q: 'Do you deliver across India?',
    a: 'Yes. We ship across India via courier partners in cushioned packaging. Shipping charges are additional and calculated based on package weight and destination.',
  },
  {
    q: 'How does the quotation process work?',
    a: 'For custom statues, we assess scale, complexity, and finishing requirements. For 3D printing services, we calculate material weight, geometry complexity, print time, and finishing needs after reviewing your file.',
  },
  {
    q: 'What is the payment process?',
    a: 'Our standard terms for custom fabrication and manufacturing are 50% advance before work begins and the remaining 50% balance during the shipping process. Shipping charges are additional.',
  },
  {
    q: 'How long does production take?',
    a: 'Turnaround times depend on geometry complexity, batch quantity, and finishing requirements, and an estimated delivery schedule is shared during project review.',
  },
];

export default function CommercialFAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggleFAQ = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  const whatsappHref = getWhatsAppUrl(
    "Hi Layer XYZ, I have a question about your custom 3D printing services."
  );

  return (
    <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#FAF7F2] border-b border-[#E8DCCB]">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 sm:mb-20">
          <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
            COMMERCIAL CLARITY
          </span>
          <h2 className="text-4xl sm:text-5xl font-sans font-semibold tracking-tight text-[#242321] uppercase mb-4">
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <p className="text-base sm:text-lg text-[#6F6B63] leading-relaxed">
            Everything you need to know about custom statues, printing your CAD files, materials, payment terms, and Pan-India shipping.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-[#F5F0E8] rounded-2xl border border-[#E8DCCB] overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFAQ(idx)}
                  className="w-full text-left p-6 sm:p-7 flex items-center justify-between gap-4 focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg font-sans font-semibold text-[#242321]">
                    {faq.q}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-[#E8DCCB] flex items-center justify-center flex-shrink-0 text-[#242321]">
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="px-6 pb-6 sm:px-7 sm:pb-7 text-sm sm:text-base text-[#6F6B63] leading-relaxed border-t border-[#E8DCCB]/60 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* WhatsApp Query Help */}
        <div className="mt-12 text-center p-6 bg-white/60 rounded-2xl border border-[#E8DCCB] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <span className="text-sm font-semibold text-[#242321] block">Have another question or custom request?</span>
            <span className="text-xs text-[#6F6B63]">Our Coimbatore team answers directly on WhatsApp.</span>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors"
          >
            <MessageCircle size={15} />
            <span>Ask us on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
