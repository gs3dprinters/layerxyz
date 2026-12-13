'use client';

import Link from 'next/link';
import { MessageSquarePlus, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';

export default function ReviewsSection() {
  const feedbackWhatsapp = getWhatsAppUrl(
    'Hi LAYER XYZ, I received my order and would like to share a review / feedback.'
  );

  return (
    <section className="py-24 sm:py-28 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
            CLIENT FEEDBACK
          </span>
          <h2 className="text-3xl sm:text-4xl font-sans font-semibold tracking-tight text-[#242321] mb-4">
            Verified Customer Reviews.
          </h2>
          <p className="text-sm sm:text-base text-[#6F6B63] leading-relaxed">
            We publish only verified feedback from patrons and manufacturing clients who have received physical orders from our studio.
          </p>
        </div>

        {/* Clean Empty-Ready Container (Zero Fabricated Testimonials) */}
        <div className="bg-[#FAF7F2] rounded-3xl p-8 sm:p-12 border border-[#E8DCCB] text-center">
          <div className="w-12 h-12 rounded-full bg-[#E8DCCB]/70 text-[#242321] flex items-center justify-center mx-auto mb-5">
            <MessageSquarePlus size={20} />
          </div>
          <h3 className="text-xl font-sans font-semibold text-[#242321] mb-2">
            Verified Reviews Are Curated Directly From Orders
          </h3>
          <p className="text-xs sm:text-sm text-[#6F6B63] max-w-lg mx-auto leading-relaxed mb-7">
            Already received a custom statue, deity idol, or 3D-printed batch order from LAYER XYZ? Share your honest experience or project photos with our team.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={feedbackWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors"
            >
              <MessageCircle size={14} />
              <span>Share Review on WhatsApp</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#D4C5B0] text-[#242321] text-xs font-mono uppercase tracking-wider hover:border-[#242321] transition-colors"
            >
              <span>Contact Studio</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
