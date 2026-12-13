'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  Check,
  ArrowRight,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  X,
  AlertCircle,
} from 'lucide-react';
import { getCustomStatueWhatsAppUrl, formatPrice } from '@/lib/utils';
import { STUDIO_INFO } from '@/lib/config';

const STATUE_CATEGORIES = [
  {
    id: 'Custom Human Statue',
    title: 'Custom Human Statues',
    desc: 'Solo busts and standing sculptures crafted from photographs of loved ones or respected elders.',
    image: '/images/products/custom-portrait-sculpture/gallery-02.webp',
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
    image: '/images/products/custom-portrait-sculpture/primary.webp',
  },
  {
    id: 'Personalised Gift',
    title: 'Personalised Gifts',
    desc: 'Bespoke gold/multi-colour figurines and signature desk keepsakes tailored for occasions.',
    image: '/images/studio/gold-suit-figurine.webp',
  },
  {
    id: 'Religious Idol',
    title: 'Religious Idols',
    desc: 'Devotional Hindu deity idols and sacred temple sculptures sculpted with classical care.',
    image: '/images/products/heritage-nandi-sculpture/primary.webp',
  },
];

const STATUE_SIZES = [
  {
    height: '10 Inch',
    heightMm: '~250 mm',
    price: 8499,
    desc: 'Compact desk and shelf display scale.',
  },
  {
    height: '15 Inch',
    heightMm: '~380 mm',
    price: 13999,
    desc: 'Substantial mantelpiece and living room sculpture.',
  },
  {
    height: '18 Inch',
    heightMm: '~455 mm',
    price: 17999,
    desc: 'Imposing statement heirloom statue.',
  },
  {
    height: 'Custom Size',
    heightMm: '100 mm to 1000 mm+',
    price: null,
    desc: 'Large installations or miniature keepsake proportions.',
  },
];

const FINISH_OPTIONS = [
  {
    id: 'single-colour-matte',
    name: 'Single-Colour Studio Matte',
    desc: 'Clean Warm Sandstone, Chalk White, or Obsidian Graphite finish highlighting sculptural planes.',
  },
  {
    id: 'temple-bronze',
    name: 'Antique Temple Bronze Patina',
    desc: 'Rich bronze-toned metallic patina suited for deity idols and classical portrait busts.',
  },
  {
    id: 'hand-painted',
    name: 'Full Hand-Painted / Multi-Colour Finish',
    desc: 'Detailed polychrome colouring reproducing attire, complexion, and ornaments from your photograph.',
  },
];

export default function CustomStatuesClient() {
  const [formData, setFormData] = useState({
    statueType: 'Custom Human Statue',
    name: '',
    phone: '',
    email: '',
    height: '10 Inch',
    customHeight: '',
    finish: 'Full Hand-Painted / Multi-Colour Finish',
    location: '',
    budget: '',
    notes: '',
  });

  const [refFile, setRefFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submissionResult, setSubmissionResult] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('Please select an image smaller than 25MB.');
      return;
    }

    setErrorMsg('');
    setRefFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setRefFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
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

    setIsSubmitting(true);

    const heightDisplay =
      formData.height === 'Custom Size' && formData.customHeight
        ? `Custom (${formData.customHeight})`
        : formData.height;

    try {
      const payload = new FormData();
      payload.append('enquiryType', 'custom-statue');
      payload.append('fullName', formData.name.trim());
      payload.append('whatsapp', formData.phone.trim());
      payload.append('email', formData.email.trim());
      payload.append('serviceRequired', formData.statueType);
      payload.append('statueSize', heightDisplay);
      payload.append('finishPreference', formData.finish);
      payload.append('deliveryLocation', formData.location.trim());
      payload.append(
        'projectDescription',
        `${formData.notes.trim() || 'No additional notes'}${
          formData.budget ? ` | Budget: ${formData.budget}` : ''
        }`
      );

      if (refFile) {
        payload.append('attachedFileName', refFile.name);
        if (refFile.size <= 4 * 1024 * 1024) {
          payload.append('file', refFile);
        }
      }

      const res = await fetch('/api/manufacturing-enquiry', {
        method: 'POST',
        body: payload,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to submit right now. Please message us on WhatsApp.');
        setIsSubmitting(false);
        return;
      }

      setSubmissionResult({
        referenceId: data.referenceId,
        message: data.message,
      });
    } catch {
      setErrorMsg('Network issue submitting enquiry. Please message us directly via WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappUrl = getCustomStatueWhatsAppUrl({
    referenceId: submissionResult?.referenceId,
    name: formData.name,
    statueType: formData.statueType,
    height:
      formData.height === 'Custom Size' && formData.customHeight
        ? formData.customHeight
        : formData.height,
    finish: formData.finish,
    location: formData.location,
    budget: formData.budget,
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
              Turn Your Memories Into Something Extraordinary.
            </h1>
            <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed mb-8">
              From family portrait sculptures, couple statues, and treasured tributes to finely sculpted religious idols — our Tiruppur studio transforms your photographs into lasting physical pieces.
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

          {/* Primary Visual Focus: Real Finished Statue Examples */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#FAF7F2]">
              <Image
                src="/images/products/kala-portrait-statue/primary.webp"
                alt="Completed full-colour family children custom portrait statue by Layer XYZ"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono uppercase px-3 py-1 rounded-full">
                Family &amp; Children Statue
              </span>
            </div>
            <div className="grid grid-rows-2 gap-4">
              <div className="relative rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#FAF7F2]">
                <Image
                  src="/images/products/custom-portrait-sculpture/gallery-02.webp"
                  alt="Seenisamy engraved portrait bust finished at Layer XYZ studio"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
                <span className="absolute bottom-2.5 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full">
                  Portrait Bust
                </span>
              </div>
              <div className="relative rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#FAF7F2]">
                <Image
                  src="/images/products/heritage-nandi-sculpture/primary.webp"
                  alt="3D printed sacred Hindu Nandi temple idol sculpture"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
                <span className="absolute bottom-2.5 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full">
                  Religious Idol
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* FINISHED EXAMPLES GALLERY ACROSS THE 5 STATUE TYPES */}
        <section className="mb-20 pt-14 border-t border-[#E8DCCB]">
          <div className="mb-10 max-w-2xl">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-2">
              REAL FINISHED EXAMPLES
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
                  <div className="relative aspect-square w-full bg-[#EFE8DC] overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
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

        {/* PRICING & SCALE OVERVIEW */}
        <section className="mb-16">
          <div className="mb-8">
            <span className="text-xs font-mono uppercase tracking-widest text-[#8C8275] block mb-1">
              STANDARD PORTRAIT PRICING
            </span>
            <h2 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321]">
              Select Statue Height
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STATUE_SIZES.map((size) => {
              const isSelected = formData.height === size.height;
              return (
                <button
                  type="button"
                  key={size.height}
                  onClick={() => setFormData({ ...formData, height: size.height })}
                  className={`text-left rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#FAF7F2] border-[#242321] shadow-md ring-2 ring-[#242321]'
                      : 'bg-white/80 border-[#E8DCCB] hover:border-[#A58B70]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-sans font-bold text-[#242321]">
                        {size.height}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#242321] text-white flex items-center justify-center text-xs">
                          ✓
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-[#8C8275] block mb-2">
                      {size.heightMm}
                    </span>
                    <p className="text-xs text-[#6F6B63] mb-4">{size.desc}</p>
                  </div>

                  <div className="pt-4 border-t border-[#E8DCCB]">
                    {size.price ? (
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#8C8275] block">
                          Starting at
                        </span>
                        <span className="text-xl font-sans font-bold text-[#242321]">
                          {formatPrice(size.price)}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#8C8275] block">
                          Pricing
                        </span>
                        <span className="text-base font-sans font-semibold text-[#242321]">
                          Custom Quote
                        </span>
                      </div>
                    )}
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
          {submissionResult ? (
            <div className="text-center py-8 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full bg-[#242321] text-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
                <Check size={28} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#A58B70] block mb-2 font-semibold">
                REFERENCE ID: {submissionResult.referenceId}
              </span>
              <h2 className="text-3xl font-sans font-semibold text-[#242321] mb-4">
                Statue Enquiry Received
              </h2>
              <p className="text-sm text-[#5A564E] leading-relaxed mb-8">
                We received your enquiry for a <strong>{formData.statueType}</strong> ({formData.height}). Tap below to share your reference photos directly with our Tiruppur studio on WhatsApp.
              </p>

              <div className="space-y-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#25D366] text-white font-medium rounded-full text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-all shadow-sm"
                >
                  <MessageCircle size={17} />
                  <span>Send Photos &amp; Chat on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmissionResult(null)}
                  className="w-full py-3 text-xs font-mono text-[#6F6B63] hover:text-[#242321]"
                >
                  Submit another enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              <div>
                <h2 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321] mb-2">
                  Custom Statue Enquiry Form
                </h2>
                <p className="text-xs sm:text-sm text-[#6F6B63]">
                  Upload reference photographs, choose size and finishing style, and we will prepare a 3D preview and exact quote before printing.
                </p>
              </div>

              {errorMsg && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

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
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
              </div>

              {formData.height === 'Custom Size' && (
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Specify Custom Dimensions / Height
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

              {/* Reference Image Upload */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Upload Reference Photograph (Optional)
                </label>
                {imagePreview ? (
                  <div className="relative inline-block border border-[#E8DCCB] rounded-2xl p-2 bg-white">
                    <img
                      src={imagePreview}
                      alt="Uploaded reference"
                      className="w-32 h-32 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-[#242321] text-white p-1 rounded-full shadow-sm hover:bg-red-600"
                      aria-label="Remove image"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-7 bg-white rounded-2xl border-2 border-dashed border-[#D4C5B0] hover:border-[#242321] transition-colors cursor-pointer text-center">
                    <UploadCloud size={28} className="text-[#8C8275] mb-2" />
                    <span className="text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold">
                      Select Reference Photograph
                    </span>
                    <span className="text-[11px] text-[#6F6B63] mt-1">
                      JPG, PNG, WEBP — Clear lighting and front/side face angle preferred
                    </span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                )}
              </div>

              {/* Finishing Preference */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-3">
                  Painting / Finishing Preference
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {FINISH_OPTIONS.map((f) => {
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
                        <span className="text-xs text-[#6F6B63] leading-relaxed block">
                          {f.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customisation Notes */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Customisation Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe attire, plinth inscription text (e.g. name/date), posture, or special event deadline..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#E8DCCB]/40 border border-[#D4C5B0] flex items-start gap-2.5 text-xs text-[#49392E]">
                <ShieldCheck size={16} className="mt-0.5 flex-shrink-0 text-[#242321]" />
                <span>
                  <strong className="text-[#242321]">Payment Terms:</strong>{' '}
                  {STUDIO_INFO.paymentTerms.details}
                </span>
              </div>

              <div className="pt-4 border-t border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-sm disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Statue Enquiry'}</span>
                  <ArrowRight size={14} />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 text-xs font-mono text-[#242321] hover:text-[#49392E]"
                >
                  <MessageCircle size={15} className="text-[#25D366]" />
                  <span>Enquire via WhatsApp directly →</span>
                </a>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
