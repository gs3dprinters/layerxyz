'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  MessageCircle,
  Cpu,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { AttachInWhatsAppNote, PrivacyNote, WhatsAppNextStep, openWhatsApp } from '@/components/ui/WhatsAppForm';
import { cleanPhoneInput, getEmailValidationError, getPrintingQuoteWhatsAppUrl } from '@/lib/utils';
import { STUDIO_INFO } from '@/lib/config';

const VERIFIED_FDM_MATERIALS = [
  {
    name: 'PLA',
    category: 'Aesthetic & Display',
    desc: 'Crisp surface detail and clean dimensional accuracy for visual prototypes, models, enclosures, and display parts.',
  },
  {
    name: 'PLA+ / PLA Pro+',
    category: 'Enhanced Strength',
    desc: 'Improved impact toughness and layer bonding over standard PLA for durable jigs, prototypes, and structural parts.',
  },
  {
    name: 'PETG',
    category: 'Functional & Mechanical',
    desc: 'Durable co-polyester offering better heat tolerance and mechanical resilience for functional brackets, covers, and end-use parts.',
  },
  {
    name: 'ABS',
    category: 'Heat Resistant',
    desc: 'Tough and handles more heat than PLA or PETG, for housings, covers, and working parts that get warm. ₹7/gram.',
  },
  {
    name: 'Other Materials (On Request)',
    category: 'Project-Dependent',
    desc: 'Specific engineering filaments may be evaluated and sourced upon request depending on geometry, quantity, and application.',
  },
];

const DEADLINE_OPTIONS = [
  'Standard Timeline (Estimated after file review)',
  'Priority Enquiry (Subject to print time & queue)',
  'Scheduled Batch Production (Planned delivery dates)',
];

/** The children follow the quote form, so their text is part of the page that search engines read. */
export default function ThreeDPrintingClient({ children }: { children?: ReactNode }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    material: 'PLA+ / PLA Pro+',
    quantity: '1',
    dimensions: '',
    deadline: DEADLINE_OPTIONS[0],
    notes: '',
  });

  const [formError, setFormError] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isOpened, setIsOpened] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 8) {
      setFormError('Please enter a valid WhatsApp contact number.');
      return;
    }
    const emailValidationErr = getEmailValidationError(formData.email, false);
    if (emailValidationErr) {
      setEmailError(emailValidationErr);
      setFormError(emailValidationErr);
      return;
    }

    openWhatsApp(generatedWhatsAppUrl, '3d-printing');
    setIsOpened(true);
  };

  const generatedWhatsAppUrl = getPrintingQuoteWhatsAppUrl({
    name: formData.name,
    phone: formData.phone,
    email: formData.email,
    material: formData.material,
    quantity: formData.quantity,
    dimensions: formData.dimensions,
    deadline: formData.deadline,
    notes: formData.notes,
  });

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-6 sm:px-10 lg:px-16">
      <div className="max-w-5xl mx-auto">
        {/* Editorial Header with Prominent Pricing & Request a Quote CTA */}
        <header className="mb-14 sm:mb-16 text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8DCCB] text-[11px] font-mono tracking-[0.2em] uppercase text-[#49392E] font-semibold mb-4">
            <Cpu size={12} />
            FDM Additive Manufacturing Services
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#242321] uppercase mb-4 leading-[1.05]">
            3D printing services in Coimbatore
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed mb-8">
            Precision FDM 3D printing designed and produced in our Coimbatore studio. Send us your 3D models or CAD files for single prototypes or scalable batch runs.
          </p>

          {/* Prominent Pricing Callout & Request a Quote CTA */}
          <div className="bg-[#242321] text-[#F5F0E8] rounded-3xl p-6 sm:p-8 border border-[#3B3833] text-left flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div>
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#A58B70] block mb-1">
                TRANSPARENT BASELINE PRICING
              </span>
              <h2 className="text-2xl sm:text-3xl font-sans font-bold text-white mb-2">
                3D Printing Starting at ₹5/gram
              </h2>
              <p className="text-xs sm:text-sm text-[#D4C5B0] leading-relaxed max-w-lg">
                Final pricing depends on material, geometry, quantity, print time and finishing requirements. Every file is reviewed manually before providing your exact quote.
              </p>
            </div>
            <div className="flex flex-col gap-3 flex-shrink-0">
              <Link
                href="/instant-quote"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border border-[#F5F0E8]/50 text-[#F5F0E8] text-xs font-mono uppercase tracking-wider font-semibold hover:bg-[#3B3833] transition-colors whitespace-nowrap"
              >
                See your price now
              </Link>
              <a
                href="#quote-form"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#F5F0E8] text-[#242321] text-xs font-mono uppercase tracking-wider font-semibold hover:bg-[#E8DCCB] transition-colors whitespace-nowrap shadow-xs"
              >
                <span>Request a Quote</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </header>

        {/* Accurate Equipment & Production Specs Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-[#FAF7F2] p-6 rounded-3xl border border-[#E8DCCB]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8C8275] block mb-2">
              ACCEPTED FORMATS
            </span>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {['.STL', '.3MF', '.STEP', '.STP', '.OBJ', '.ZIP'].map((fmt) => (
                <span key={fmt} className="px-2.5 py-1 bg-[#E8DCCB]/70 rounded-md text-xs font-mono font-semibold text-[#242321]">
                  {fmt}
                </span>
              ))}
            </div>
            <p className="text-xs text-[#6F6B63] leading-relaxed">
              Standard 3D mesh files (.STL, .3MF, .OBJ) and engineering solids (.STEP, .STP) reviewed for printability.
            </p>
          </div>

          <div className="bg-[#FAF7F2] p-6 rounded-3xl border border-[#E8DCCB]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8C8275] block mb-2">
              EQUIPMENT &amp; BUILD SIZE
            </span>
            <h3 className="text-lg font-sans font-bold text-[#242321] mb-1">
              FDM 3D Printing
            </h3>
            <p className="text-xs text-[#6F6B63] leading-relaxed">
              Up to 256 × 256 × 256 mm build volume per single printed section, with precision modular splitting and assembly for larger components.
            </p>
          </div>

          <div className="bg-[#FAF7F2] p-6 rounded-3xl border border-[#E8DCCB]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8C8275] block mb-2">
              VOLUME &amp; LEAD TIME
            </span>
            <h3 className="text-lg font-sans font-bold text-[#242321] mb-1">
              Flexible Batch Production
            </h3>
            <p className="text-xs text-[#6F6B63] leading-relaxed">
              Supports one-off functional prototypes as well as small and medium batch production runs. Estimated turnaround is confirmed upon file review.
            </p>
          </div>
        </div>

        {/* Verified Materials Overview */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <span className="text-xs font-mono uppercase tracking-widest text-[#8C8275] block mb-1">
              VERIFIED FDM FILAMENTS
            </span>
            <h2 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321]">
              Supported Studio Materials
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
            {VERIFIED_FDM_MATERIALS.map((mat, index) => (
              <button
                type="button"
                key={mat.name}
                onClick={() => setFormData({ ...formData, material: mat.name })}
                className={`text-left rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between ${
                  index < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
                } ${index === VERIFIED_FDM_MATERIALS.length - 1 ? 'sm:col-span-2' : ''} ${
                  formData.material === mat.name
                    ? 'bg-[#FAF7F2] border-[#242321] shadow-md ring-2 ring-[#242321]'
                    : 'bg-white/80 border-[#E8DCCB] hover:border-[#A58B70]'
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#A58B70] block mb-1">
                    {mat.category}
                  </span>
                  <h3 className="text-base font-sans font-bold text-[#242321] mb-2 flex items-center justify-between">
                    <span>{mat.name}</span>
                    {formData.material === mat.name && <CheckCircle2 size={16} className="text-[#242321]" />}
                  </h3>
                  <p className="text-xs text-[#6F6B63] leading-relaxed">{mat.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E8DCCB] text-[11px] font-mono text-[#8C8275]">
                  {formData.material === mat.name ? 'Selected for quote' : 'Select material'}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Commercial Payment & Turnaround Note */}
        <section className="mb-14 bg-[#FAF7F2] rounded-3xl p-6 sm:p-8 border border-[#E8DCCB] flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#E8DCCB] flex items-center justify-center text-[#242321] flex-shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div className="flex-grow">
            <span className="text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold block mb-0.5">
              Pricing, Finishing &amp; Payment Terms
            </span>
            <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed">
              {STUDIO_INFO.productionStatement} Standard commercial terms: <strong>50% advance before printing begins</strong> and <strong>50% balance during dispatch</strong>. Shipping charges are additional based on parcel weight and destination.
            </p>
          </div>
        </section>

        {/* Working Quotation Enquiry Form */}
        <section
          id="quote-form"
          className="bg-[#FAF7F2] rounded-3xl p-7 sm:p-12 border border-[#E8DCCB] shadow-xs scroll-mt-24"
        >
          {isOpened ? (
            <WhatsAppNextStep
              url={generatedWhatsAppUrl}
              attach="your 3D model"
              onEdit={() => setIsOpened(false)}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              <div>
                <h2 className="text-2xl font-sans font-semibold text-[#242321] mb-2">
                  Request a 3D Printing Quotation
                </h2>
                <p className="text-xs sm:text-sm text-[#6F6B63]">
                  Fill this in and we open WhatsApp with your details ready to send. All quotes are reviewed manually before production based on weight, geometry, material, and finishing needs.
                </p>
              </div>

              {formError && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Contact Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anand Sivakumar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: cleanPhoneInput(e.target.value) })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="name@company.in"
                    value={formData.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, email: val });
                      if (emailError) setEmailError(getEmailValidationError(val, false));
                    }}
                    onBlur={() => setEmailError(getEmailValidationError(formData.email, false))}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'printing-email-error' : undefined}
                    className={`w-full px-4 py-3 bg-white rounded-xl border text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 ${
                      emailError
                        ? 'border-red-400 focus:ring-red-400'
                        : 'border-[#E8DCCB] focus:ring-[#242321]'
                    }`}
                  />
                  {emailError && (
                    <p id="printing-email-error" className="mt-1.5 text-xs text-red-600" role="alert">
                      {emailError}
                    </p>
                  )}
                </div>
              </div>

              <AttachInWhatsAppNote>
                You attach your 3D model in WhatsApp (STL, 3MF, STEP, OBJ or ZIP). Want a price straight away?{' '}
                <Link href="/instant-quote" className="font-semibold underline underline-offset-2">
                  See your price now
                </Link>
              </AttachInWhatsAppNote>

              {/* Quantity, Dimensions & Estimated Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Quantity *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1 prototype, 25 pcs"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Approx. Dimensions (mm)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 120 × 80 × 45 mm"
                    value={formData.dimensions}
                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Preferred Schedule
                  </label>
                  <select
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  >
                    {DEADLINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Additional Requirements */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Technical Instructions / Infill / Colour Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. strength requirements, infill preference, assembly clearances, or finishing needs..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                />
              </div>

              <div className="pt-4 border-t border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#242321] text-[#F5F0E8] font-medium hover:bg-[#49392E] transition-all rounded-full text-xs font-mono uppercase tracking-wider shadow-sm"
                >
                  <MessageCircle size={16} />
                  <span>Continue on WhatsApp</span>
                </button>
                <PrivacyNote />
              </div>
            </form>
          )}
        </section>

        {children}
      </div>
    </div>
  );
}
