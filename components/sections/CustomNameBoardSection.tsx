'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';

export default function CustomNameBoardSection() {
  const whatsappUrl = getWhatsAppUrl(
    'Hi Layer XYZ, I would like to order a Custom Name Board (starting from ₹499 for 10 inches wide). Please share customization options and delivery details.'
  );

  return (
    <section
      id="custom-name-board"
      className="py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* LEFT: Editorial Studio Photograph */}
          <div className="lg:col-span-6">
            <Link
              href="/product/custom-name-board"
              className="group block relative aspect-square w-full overflow-hidden rounded-3xl border border-[#E8DCCB] bg-[#242321] shadow-[0_20px_50px_rgba(36,35,33,0.08)]"
            >
              <Image
                src="/images/products/custom-name-board.jpg"
                alt="Custom Name Board with crisp raised white lettering on a matte black desk stand"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </div>

          {/* RIGHT: Details, Starting Price & CTAs */}
          <div className="lg:col-span-6 space-y-7">
            <div>
              <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
                DESK &amp; OFFICE NAME BOARDS
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-semibold tracking-tight text-[#242321] leading-[1.08] mb-5">
                Custom Name Board.
              </h2>
              <p className="text-base sm:text-lg text-[#6F6B63] leading-relaxed max-w-xl">
                Personalised 3D printed desk name boards crafted with raised lettering, a clean dividing line, and a sturdy stand base. Made to order for offices, clinics, cabins, reception desks, and thoughtful gifting.
              </p>
            </div>

            {/* Pricing Highlight */}
            <div className="p-6 sm:p-7 rounded-3xl bg-[#FAF7F2] border border-[#E8DCCB] max-w-md space-y-2">
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#A58B70] block font-medium">
                STARTING PRICE
              </span>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl sm:text-4xl font-sans font-semibold tracking-tight text-[#242321]">
                  From ₹499
                </span>
                <span className="text-sm font-mono text-[#6F6B63]">
                  (10 inches wide)
                </span>
              </div>
              <p className="text-xs text-[#6F6B63] leading-relaxed pt-1">
                Custom name, optional designation or title, and wider sizes available on request. Final pricing depends on width and finishing.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/product/custom-name-board"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-xs"
              >
                <span>Order Name Board</span>
                <ArrowRight size={14} />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white text-[#242321] border border-[#242321] text-xs font-mono uppercase tracking-wider hover:bg-[#E8DCCB]/50 transition-colors"
              >
                <span>Enquire on WhatsApp</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
