'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Ruler,
  Palette,
  Truck,
} from 'lucide-react';
import { PhotoUpload, usePhotoUploads } from '@/components/ui/PhotoUpload';
import { PrivacyNote, WhatsAppNextStep, openWhatsApp } from '@/components/ui/WhatsAppForm';
import { cleanPhoneInput, getCustomStatueWhatsAppUrl, formatPrice } from '@/lib/utils';
import { STUDIO_INFO } from '@/lib/config';

const STATUE_CATEGORIES = [
  {
    id: 'Custom Human Statue',
    title: 'Custom Human Statues',
    desc: 'Solo busts and standing sculptures crafted from photographs of loved ones or respected elders.',
    image: '/images/instagram/seenisamy-bust.webp',
  },
  {
    id: 'Family Statue',
    title: 'Family Statues',
    desc: 'Preserve sibling, parent, and multi-generation portraits as physical heirloom sculptures.',
    image: '/images/products/kala-portrait-statue/primary.webp',
  },
  {
    id: 'Couple Statue',
    title: 'Couple Statues',
    desc: 'Anniversary, wedding, and commemorative two-person sculptures made from photos.',
    image: '/images/instagram/male-portrait-bust.webp',
  },
  {
    id: 'Personalised Gift',
    title: 'Personalised Gifts',
    desc: 'Bespoke collectible figurines, busts, and signature desk keepsakes tailored for occasions.',
    image: '/images/instagram/vijay-figurine.webp',
  },
  {
    id: 'Religious Idol',
    title: 'Religious Idols',
    desc: 'Devotional Hindu deity idols and sacred temple sculptures sculpted with classical care.',
    image: '/images/instagram/lord-vishnu-statue.webp',
  },
];

const SCALE_COMPARISONS = [
  {
    height: '10 Inch',
    heightMm: '~250 mm',
    price: 5499,
    scaleLabel: 'Desk & Shelf Scale',
    image: '/images/products/custom-portrait-sculpture/gallery-02.webp',
    alt: 'Representative compact desk portrait sculpture scale example (~10 inch class)',
    desc: 'Compact display proportion suited for study desks, bookshelves, and bedside tables.',
    includes: STUDIO_INFO.standardStatuePricing[0].includes,
  },
  {
    height: '15 Inch',
    heightMm: '~380 mm',
    price: 13999,
    scaleLabel: 'Centerpiece Scale',
    image: '/images/products/kala-portrait-statue/primary.webp',
    alt: 'Representative medium centerpiece portrait statue scale example (~15 inch class)',
    desc: 'Balanced medium-format proportions suited for living room consoles and family altars.',
    includes: STUDIO_INFO.standardStatuePricing[1].includes,
  },
  {
    height: '18 Inch',
    heightMm: '~455 mm',
    price: 17999,
    scaleLabel: 'Statement Heirloom Scale',
    image: '/images/studio/sectional-bust-production.webp',
    alt: 'Representative large statement sectional portrait bust comparison (~18 inch class vs standard figurine)',
    desc: 'Commanding display presence built with precision-aligned multi-section construction.',
    includes: STUDIO_INFO.standardStatuePricing[2].includes,
  },
];

const FINISHING_EXAMPLES = [
  {
    id: 'single-colour-matte',
    name: 'Single-Colour Studio Matte',
    tag: 'Raw / Monochrome Finish',
    image: '/images/products/custom-portrait-sculpture/gallery-03.webp',
    alt: 'Unpainted single-colour grey studio 3D printed portrait bust showing fine facial sculpting',
    desc: 'Clean neutral monochrome finish highlighting sculptural depth, brow lines, and fabric folds.',
  },
  {
    id: 'silk-metallic',
    name: 'Silk Gold / Bronze Tone',
    tag: 'Single-Filament Metallic Sheen',
    image: '/images/studio/gold-suit-figurine.webp',
    alt: 'Silk Gold 3D printed standing suit figurine with metallic lustre on bevelled base',
    desc: 'Printed directly in silk-metallic or antique bronze tones for award-like visual warmth.',
  },
  {
    id: 'hand-painted',
    name: 'Hand-Painted & Polychrome Finish',
    tag: 'Detailed Partner Finishing',
    image: '/images/products/kala-portrait-statue/primary.webp',
    alt: 'Detailed painted portrait statue showing lifelike skin tones and attire colours',
    desc: 'Realistic complexion, eyes, and traditional attire colours, completed with specialist finishing partners for selected projects.',
  },
];

/** The children follow the enquiry form, so their text is part of the page that search engines read. */
export default function CustomStatuesClient({ children }: { children?: ReactNode }) {
  const [formData, setFormData] = useState({
    statueType: 'Custom Human Statue',
    name: '',
    phone: '',
    email: '',
    height: '10 Inch',
    customHeight: '',
    finish: 'Hand-Painted & Polychrome Finish',
    location: '',
    budget: '',
    notes: '',
  });

  const photoUploads = usePhotoUploads();
  const [isOpened, setIsOpened] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid WhatsApp phone number.');
      return;
    }
    if (!formData.location.trim()) {
      setErrorMsg('Please enter your delivery city or pin code.');
      return;
    }
    if (photoUploads.isUploading) {
      setErrorMsg('Your photos are still uploading. Please wait a moment, then try again.');
      return;
    }
    if (photoUploads.hasFailed) {
      setErrorMsg('A photo did not upload. Try it again or remove it, then continue.');
      return;
    }

    openWhatsApp(whatsappUrl, 'custom-statues');
    setIsOpened(true);
  };

  const whatsappUrl = getCustomStatueWhatsAppUrl({
    name: formData.name,
    phone: formData.phone,
    email: formData.email,
    statueType: formData.statueType,
    height:
      formData.height === 'Custom Size' && formData.customHeight
        ? `Custom (${formData.customHeight})`
        : formData.height,
    finish: formData.finish,
    location: formData.location,
    budget: formData.budget,
    photoLinks: photoUploads.links,
    notes: formData.notes,
  });

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-6 sm:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto">
        {/* HERO SECTION */}
        <header className="mb-16 sm:mb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8DCCB]/80 border border-[#D4C5B0] text-[11px] font-mono tracking-[0.2em] uppercase text-[#49392E] font-medium mb-4">
              <Sparkles size={12} />
              BESPOKE STATUES &amp; IDOLS
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#242321] mb-5 leading-[1.03]">
              Custom 3D Printed Statues From Your Photos.
            </h1>
            <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed mb-8">
              Turn your memories into something extraordinary. From family portrait sculptures, couple statues, and treasured tributes to finely sculpted religious idols — {STUDIO_INFO.productionStatement}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#statue-enquiry"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-sm"
              >
                <span>Order Your Custom Statue</span>
                <ArrowRight size={14} />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors shadow-xs"
              >
                <MessageCircle size={15} />
                <span>WhatsApp Reference Photo</span>
              </a>
            </div>
          </div>

          {/* Real Completed Works Showcase */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#EDE5D8]">
              <Image
                src="/images/instagram/lord-vishnu-statue.webp"
                alt="3D printed Lord Vishnu deity idol on lotus pedestal by Layer XYZ"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-contain p-2"
              />
              <span className="absolute bottom-3 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono uppercase px-3 py-1 rounded-full">
                Sacred Deity Idol
              </span>
            </div>
            <div className="grid grid-rows-2 gap-4">
              <div className="relative rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#EDE5D8]">
                <Image
                  src="/images/instagram/seenisamy-bust.webp"
                  alt="Seenisamy engraved portrait bust finished at Layer XYZ studio"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-contain p-2"
                />
                <span className="absolute bottom-2.5 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full">
                  Portrait Bust
                </span>
              </div>
              <div className="relative rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#EDE5D8]">
                <Image
                  src="/images/instagram/vijay-bust.webp"
                  alt="Thalapathy Vijay custom portrait bust sculpted by Layer XYZ"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-contain p-2"
                />
                <span className="absolute bottom-2.5 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full">
                  Signature Bust
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* STATUE CATEGORIES */}
        <section className="mb-20 pt-14 border-t border-[#E8DCCB]">
          <div className="mb-10 max-w-2xl">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-2">
              STATUE STYLES &amp; COMMISSIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-semibold text-[#242321]">
              Crafted From Photographs &amp; Devotional Concepts
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {STATUE_CATEGORIES.map((cat) => {
              const isSelected = formData.statueType === cat.id;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setFormData({ ...formData, statueType: cat.id })}
                  className={`text-left group rounded-3xl overflow-hidden border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#FAF7F2] border-[#242321] ring-2 ring-[#242321] shadow-md'
                      : 'bg-[#FAF7F2] border-[#E8DCCB] hover:border-[#A58B70]'
                  }`}
                >
                  <div className="relative aspect-square w-full bg-[#EDE5D8] overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-grow justify-between">
                    <div>
                      <h3 className="text-base font-sans font-semibold text-[#242321] mb-1">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-[#6F6B63] leading-relaxed">{cat.desc}</p>
                    </div>
                    <span className="mt-3 text-[10px] font-mono uppercase tracking-wider text-[#49392E] font-semibold">
                      {isSelected ? '✓ Selected Style' : 'Select Style →'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ACTUAL SCALE COMPARISON PHOTOGRAPHS (10", 15", 18") & INCLUDED PRICING */}
        <section className="mb-20 pt-14 border-t border-[#E8DCCB]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] flex items-center gap-1.5 mb-2">
                <Ruler size={13} />
                SIZE TIERS &amp; SCALE COMPARISON
              </span>
              <h2 className="text-3xl sm:text-4xl font-sans font-semibold text-[#242321]">
                Compare 10&quot;, 15&quot; and 18&quot; Statue Proportions
              </h2>
              <p className="text-sm text-[#6F6B63] mt-2">
                Representative studio photographs showing display presence across our three standard heights. Select a tier below to pre-fill your enquiry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, height: 'Custom Size' })}
              className={`px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-wider border transition-colors self-start ${
                formData.height === 'Custom Size'
                  ? 'bg-[#242321] text-[#F5F0E8] border-[#242321]'
                  : 'bg-[#FAF7F2] text-[#242321] border-[#D4C5B0] hover:border-[#242321]'
              }`}
            >
              {formData.height === 'Custom Size' ? '✓ Custom Dimensions Selected' : 'Need Custom Dimensions?'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 mb-8">
            {SCALE_COMPARISONS.map((tier) => {
              const isSelected = formData.height === tier.height;
              return (
                <div
                  key={tier.height}
                  onClick={() => setFormData({ ...formData, height: tier.height })}
                  className={`cursor-pointer rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#FAF7F2] border-[#242321] shadow-md ring-2 ring-[#242321]'
                      : 'bg-[#FAF7F2] border-[#E8DCCB] hover:border-[#A58B70]'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full bg-[#EDE5D8] overflow-hidden">
                      <Image
                        src={tier.image}
                        alt={tier.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-contain object-center p-2"
                      />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#242321]/90 text-[#F5F0E8] text-[10px] font-mono uppercase tracking-wider">
                        {tier.height} ({tier.heightMm})
                      </span>
                      {isSelected && (
                        <span className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-[#242321] text-white flex items-center justify-center text-xs shadow-sm">
                          ✓
                        </span>
                      )}
                    </div>

                    <div className="p-6 sm:p-7">
                      <div className="flex items-baseline justify-between gap-2 mb-2">
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-[#8C8275] block">
                            {tier.scaleLabel}
                          </span>
                          <h3 className="text-2xl font-sans font-bold text-[#242321]">
                            {tier.height} Statue
                          </h3>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-mono uppercase text-[#8C8275] block">
                            Starting at
                          </span>
                          <span className="text-xl font-sans font-bold text-[#242321]">
                            {formatPrice(tier.price)}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[#6F6B63] leading-relaxed mb-5">
                        {tier.desc}
                      </p>

                      {/* Clearly Clarify What Starting Price Includes */}
                      <div className="pt-4 border-t border-[#E8DCCB]">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#49392E] font-semibold block mb-2.5">
                          Included in starting price:
                        </span>
                        <ul className="space-y-2">
                          {tier.includes.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-xs text-[#5A564E]">
                              <CheckCircle2 size={14} className="text-[#A58B70] mt-0.5 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#E8DCCB]/70 flex items-center justify-between text-xs font-mono">
                    <span className="text-[#6F6B63]">Shipping additional where applicable</span>
                    <span className="font-semibold text-[#242321]">
                      {isSelected ? 'Selected ✓' : 'Select Tier'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Transparent Shipping & Pricing Clarification Banner */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#5A564E]">
            <div className="flex items-start gap-3">
              <Truck size={18} className="text-[#242321] mt-0.5 flex-shrink-0" />
              <p className="leading-relaxed">
                <strong className="text-[#242321]">Pricing &amp; Shipping Note:</strong> Starting prices cover single-figure sculpting and standard studio finish. Multi-person statues, intricate custom bases, specialist hand-painting, and <strong>delivery/shipping charges are additional where applicable</strong> and quoted transparently prior to your 50% advance payment.
              </p>
            </div>
          </div>
        </section>

        {/* PAINTING & FINISHING EXAMPLES SECTION */}
        <section className="mb-20 pt-14 border-t border-[#E8DCCB]">
          <div className="mb-10 max-w-2xl">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] flex items-center gap-1.5 mb-2">
              <Palette size={13} />
              PAINTING &amp; FINISHING OPTIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-semibold text-[#242321] mb-2">
              Surface &amp; Colour Treatments
            </h2>
            <p className="text-sm text-[#6F6B63]">
              {STUDIO_INFO.productionStatement} Choose the finish style that best suits your statue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {FINISHING_EXAMPLES.map((fin) => {
              const isSelected = formData.finish === fin.name;
              return (
                <button
                  type="button"
                  key={fin.id}
                  onClick={() => setFormData({ ...formData, finish: fin.name })}
                  className={`text-left group rounded-3xl overflow-hidden border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#FAF7F2] border-[#242321] ring-2 ring-[#242321] shadow-md'
                      : 'bg-[#FAF7F2] border-[#E8DCCB] hover:border-[#A58B70]'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full bg-[#EDE5D8] overflow-hidden">
                      <Image
                        src={fin.image}
                        alt={fin.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-contain object-center p-2 group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#F5F0E8]/95 text-[#242321] text-[10px] font-mono uppercase tracking-wider border border-[#D4C5B0]">
                        {fin.tag}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-sans font-semibold text-[#242321] mb-1.5 flex items-center justify-between">
                        <span>{fin.name}</span>
                        {isSelected && <CheckCircle2 size={16} className="text-[#242321]" />}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed">
                        {fin.desc}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-3.5 border-t border-[#E8DCCB] text-[11px] font-mono uppercase tracking-wider text-[#49392E]">
                    {isSelected ? 'Selected Finishing Style ✓' : 'Select This Finish'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ENQUIRY FORM */}
        <section
          id="statue-enquiry"
          className="max-w-4xl mx-auto bg-[#FAF7F2] rounded-3xl p-7 sm:p-12 border border-[#E8DCCB] shadow-xs scroll-mt-24"
        >
          {isOpened ? (
            <WhatsAppNextStep
              url={whatsappUrl}
              attach={photoUploads.links.length === 0 ? 'your reference photos' : undefined}
              onEdit={() => setIsOpened(false)}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              <div>
                <h2 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321] mb-2">
                  Custom Statue Enquiry Form
                </h2>
                <p className="text-xs sm:text-sm text-[#6F6B63]">
                  Tell us about your statue. We open WhatsApp with your details ready to send, including your size
                  ({formData.height}) and finish ({formData.finish}).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Delivery City / Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chennai, Tamil Nadu - 600001"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Selected Size &amp; Optional Budget
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full px-3 py-3 bg-white rounded-xl border border-[#E8DCCB] text-xs font-mono text-[#242321] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                    >
                      <option value="10 Inch">10 Inch (₹5,499+)</option>
                      <option value="15 Inch">15 Inch (₹13,999+)</option>
                      <option value="18 Inch">18 Inch (₹17,999+)</option>
                      <option value="Custom Size">Custom Size</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Budget (Opt.)"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-3 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                    />
                  </div>
                </div>
              </div>

              {formData.height === 'Custom Size' && (
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Specify Custom Height / Dimensions
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 24 inches tall or tabletop 6 inch figure"
                    value={formData.customHeight}
                    onChange={(e) => setFormData({ ...formData, customHeight: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321]"
                  />
                </div>
              )}

              <PhotoUpload uploads={photoUploads} />

              {/* Finishing Preference Selector */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Finishing Preference
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {FINISHING_EXAMPLES.map((f) => {
                    const isSelected = formData.finish === f.name;
                    return (
                      <button
                        type="button"
                        key={f.id}
                        onClick={() => setFormData({ ...formData, finish: f.name })}
                        className={`text-left p-4 rounded-2xl border transition-all ${
                          isSelected
                            ? 'bg-white border-[#242321] ring-2 ring-[#242321]'
                            : 'bg-white/60 border-[#E8DCCB] hover:border-[#A58B70]'
                        }`}
                      >
                        <span className="text-sm font-semibold text-[#242321] block mb-1">
                          {f.name}
                        </span>
                        <span className="text-[11px] text-[#6F6B63] block">{f.tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customisation Notes */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Customisation Requirements &amp; Inscription
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe pose, traditional attire, base inscription (name/date), or any target occasion..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#E8DCCB]/40 border border-[#D4C5B0] flex items-start gap-2.5 text-xs text-[#49392E]">
                <ShieldCheck size={16} className="mt-0.5 flex-shrink-0 text-[#242321]" />
                <span>
                  <strong className="text-[#242321]">Payment &amp; Shipping Terms:</strong>{' '}
                  {STUDIO_INFO.paymentTerms.details}
                </span>
              </div>

              {errorMsg && (
                <div role="alert" className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-4 border-t border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-sm"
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
