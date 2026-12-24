import Link from 'next/link';
import { MessageCircle, Mail, MapPin } from 'lucide-react';
import { STUDIO_INFO } from '@/lib/config';
import { getWhatsAppUrl } from '@/lib/utils';
import ContactFormClient from './ContactFormClient';

export const metadata = {
  title: 'Contact Studio — Custom Products & Manufacturing Enquiries',
  description:
    'Get in touch with LAYER XYZ studio in Coimbatore, Tamil Nadu for custom 3D printed statues, 3D printing quotations starting at ₹5/gram, and bulk manufacturing.',
  alternates: {
    canonical: 'https://layerxyz.vercel.app/contact',
  },
};

export default function ContactPage() {
  const whatsappHref = getWhatsAppUrl(
    "Hi LAYER XYZ, I'm reaching out from your contact page to enquire about custom products or 3D printing services."
  );

  return (
    <div className="min-h-screen bg-[#F5F0E8] pt-28 sm:pt-36 pb-20 px-6 md:px-12 text-[#242321]">
      <div className="max-w-4xl mx-auto">
        <header className="mb-14 text-center max-w-2xl mx-auto">
          <p className="text-xs font-mono tracking-widest uppercase text-[#8C8275] mb-3">
            GET IN TOUCH
          </p>
          <h1 className="text-4xl sm:text-5xl font-sans font-semibold tracking-tight text-[#242321] mb-4">
            Contact Studio.
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">
            Have a question about a custom statue, want to discuss an STL/CAD manufacturing quotation, or need bulk batch production? We are ready to assist.
          </p>
        </header>

        {/* Contact Cards Grid */}
        <div className={`grid grid-cols-1 gap-6 mb-12 ${STUDIO_INFO.email ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
          <div className="bg-[#FAF7F2] p-7 rounded-3xl border border-[#E8DCCB] shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#25D366]/15 text-[#25D366] flex items-center justify-center mb-5">
                <MessageCircle size={22} />
              </div>
              <h2 className="text-lg font-sans font-semibold text-[#242321] mb-1">
                WhatsApp Studio
              </h2>
              <p className="text-xs text-[#6F6B63] mb-4">
                Fastest response for design reviews, quotes, and order updates.
              </p>
              <div className="text-base font-bold font-mono text-[#242321] mb-5">
                {STUDIO_INFO.phoneDisplay}
              </div>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors shadow-xs"
            >
              <MessageCircle size={15} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {STUDIO_INFO.email && (
            <div className="bg-[#FAF7F2] p-7 rounded-3xl border border-[#E8DCCB] shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#E8DCCB] text-[#242321] flex items-center justify-center mb-5">
                  <Mail size={20} />
                </div>
                <h2 className="text-lg font-sans font-semibold text-[#242321] mb-1">
                  Direct Email
                </h2>
                <p className="text-xs text-[#6F6B63] mb-4">
                  For formal purchase orders, CAD assemblies, and B2B queries.
                </p>
                <a
                  href={`mailto:${STUDIO_INFO.email}`}
                  className="text-sm font-semibold font-mono text-[#242321] hover:underline block mb-5 break-all"
                >
                  {STUDIO_INFO.email}
                </a>
              </div>

              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="inline-flex items-center justify-center w-full py-3 px-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors"
              >
                Send an Email
              </a>
            </div>
          )}

          <div className="bg-[#FAF7F2] p-7 rounded-3xl border border-[#E8DCCB] shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#E8DCCB] text-[#242321] flex items-center justify-center mb-5">
                <MapPin size={20} />
              </div>
              <h2 className="text-lg font-sans font-semibold text-[#242321] mb-1">
                Studio Location
              </h2>
              <p className="text-xs text-[#6F6B63] mb-4">
                In-house design &amp; digital fabrication studio.
              </p>
              <p className="text-sm font-medium text-[#242321] mb-5">
                {STUDIO_INFO.locationDisplay}
              </p>
            </div>

            <span className="text-[11px] font-mono text-[#8C8275] text-center block py-3 bg-white/70 rounded-full border border-[#E8DCCB]">
              Pan-India Delivery
            </span>
          </div>
        </div>

        {/* Direct Working Contact Form */}
        <div className="mb-12">
          <ContactFormClient />
        </div>

        {/* Dedicated Landing Shortcuts */}
        <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-[#E8DCCB] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-sans font-semibold text-[#242321] mb-1">
              Have CAD Files or Reference Photos Ready?
            </h3>
            <p className="text-xs sm:text-sm text-[#6F6B63]">
              Use our specialised intake forms for manufacturing or custom portrait statues.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Link
              href="/custom-statues"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-[#242321] text-[#F5F0E8] rounded-full font-medium text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors whitespace-nowrap"
            >
              Custom Statues →
            </Link>
            <Link
              href="/manufacturing"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-white border border-[#242321] text-[#242321] rounded-full font-medium text-xs font-mono uppercase tracking-wider hover:bg-[#FAF7F2] transition-colors whitespace-nowrap"
            >
              Manufacturing →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
