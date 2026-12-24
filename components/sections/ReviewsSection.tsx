'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';

/**
 * Compact feedback invitation.
 * Shown instead of an empty reviews grid until real, verified customer
 * reviews are added. No fabricated testimonials.
 */
export default function ReviewsSection() {
  const feedbackWhatsapp = getWhatsAppUrl(
    'Hi LAYER XYZ, I received my order and would like to share a review / feedback.'
  );

  return (
    <section className="py-14 sm:py-16 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]">
      <div className="max-w-5xl mx-auto bg-[#FAF7F2] rounded-3xl px-7 py-8 sm:px-10 border border-[#E8DCCB] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-xl sm:text-2xl font-sans font-semibold tracking-tight text-[#242321] mb-2">
            Received an order from us?
          </h2>
          <p className="text-sm text-[#6F6B63] leading-relaxed">
            We&apos;d love to hear how your statue, idol, gift or batch order turned out. Photos of your print are always welcome.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a
            href={feedbackWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex justify-center items-center gap-2 px-6 py-3 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors"
          >
            <MessageCircle size={14} />
            <span>Share Feedback</span>
          </a>
          <Link
            href="/contact"
            className="inline-flex justify-center items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#D4C5B0] text-[#242321] text-xs font-mono uppercase tracking-wider hover:border-[#242321] transition-colors"
          >
            <span>Contact Studio</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
