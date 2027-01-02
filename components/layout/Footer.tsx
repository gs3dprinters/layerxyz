'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { getWhatsAppUrl } from '@/lib/utils';
import { STUDIO_INFO } from '@/lib/config';

export function Footer() {
  const whatsappHref = getWhatsAppUrl(
    'Hi LAYER XYZ, I am reaching out regarding your products and manufacturing services.'
  );

  return (
    <footer className="bg-[#FAF7F2] border-t border-[#E8DCCB] pt-16 pb-10 text-[#242321]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-14">
          {/* Column 1: LAYER XYZ Identity */}
          <div className="flex flex-col space-y-4">
            <Logo />
            <p className="text-sm text-[#6F6B63] leading-relaxed">
              Transforming ideas into physical products through creative design and advanced 3D printing.
            </p>
            <div className="pt-2">
              <span className="text-xs font-mono text-[#8C8275] block">
                {STUDIO_INFO.locationDisplay}
              </span>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="flex flex-col space-y-2.5">
            <h3 className="font-semibold text-xs tracking-wider uppercase text-[#8C8275] mb-1 font-mono">
              Navigation
            </h3>
            <Link href="/" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Home
            </Link>
            <Link href="/shop" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Shop
            </Link>
            <Link href="/manufacturing" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Manufacturing
            </Link>
            <Link href="/portfolio" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Portfolio
            </Link>
            <Link href="/about" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Contact
            </Link>
          </div>

          {/* Column 3: Services */}
          <div className="flex flex-col space-y-2.5">
            <h3 className="font-semibold text-xs tracking-wider uppercase text-[#8C8275] mb-1 font-mono">
              Services
            </h3>
            <Link href="/3d-printing" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              3D Printing in Coimbatore
            </Link>
            <Link href="/3d-printing-tamil-nadu" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              3D Printing in Tamil Nadu
            </Link>
            <Link href="/manufacturing" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Bulk Manufacturing
            </Link>
            <Link href="/industrial-design" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Industrial Design and CAD
            </Link>
            <Link href="/instant-quote" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Instant 3D Print Price
            </Link>
            <Link href="/tools/stl-splitter" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Free STL Splitter
            </Link>
            <Link href="/tools/stl-hollower" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Free STL Hollower
            </Link>
            <Link href="/tools" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              All Free 3D Tools
            </Link>
            <Link href="/custom-statues" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              Custom Statues
            </Link>
            <Link href="/3d-printing-cost" className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm">
              3D Printing Cost Guide
            </Link>
          </div>

          {/* Column 4: Connect */}
          <div className="flex flex-col space-y-3">
            <h3 className="font-semibold text-xs tracking-wider uppercase text-[#8C8275] mb-1 font-mono">
              Connect
            </h3>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm font-mono flex items-center gap-2"
            >
              <span>WhatsApp: {STUDIO_INFO.phoneDisplay}</span>
            </a>
            {STUDIO_INFO.instagramUrl && (
              <a
                href={STUDIO_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#242321] text-[#6F6B63] transition-colors text-sm"
              >
                Instagram
              </a>
            )}
            <div className="pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors shadow-xs"
              >
                <MessageCircle size={15} />
                <span>Contact on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-[#E8DCCB] text-xs text-[#8C8275] gap-3">
          <p>© {new Date().getFullYear()} LAYER XYZ. {STUDIO_INFO.locationDisplay}.</p>
          <div className="flex items-center gap-5">
            <Link href="/faq" className="hover:text-[#242321]">
              FAQ
            </Link>
            <Link href="/shipping" className="hover:text-[#242321]">
              Shipping
            </Link>
            <Link href="/returns" className="hover:text-[#242321]">
              Returns &amp; Care
            </Link>
            <Link href="/privacy" className="hover:text-[#242321]">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
