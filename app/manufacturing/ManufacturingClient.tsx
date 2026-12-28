'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Factory,
  Layers,
  Cpu,
  Wrench,
  RotateCcw,
  Box,
  Lightbulb,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { STUDIO_INFO } from '@/lib/config';
import { ENGINEERING_EXAMPLES } from '@/data/engineeringSources';
import { AttachInWhatsAppNote, WhatsAppNextStep, openWhatsApp } from '@/components/ui/WhatsAppForm';
import { cleanPhoneInput, getEmailValidationError, getManufacturingWhatsAppUrl } from '@/lib/utils';

const SERVICES = [
  {
    title: 'Bulk FDM 3D Printing',
    desc: 'Consistent multi-unit batch production without injection-moulding wait times or tooling overhead.',
    icon: Layers,
  },
  {
    title: 'Industrial Part Manufacturing',
    desc: 'Durable housings, fixtures, jigs, and functional mounts built for workshop and commercial use.',
    icon: Factory,
  },
  {
    title: 'CAD Modelling',
    desc: 'Creation of watertight, print-ready 3D parametric geometry from sketches, measurements, or briefs.',
    icon: Box,
  },
  {
    title: 'Reverse Engineering',
    desc: 'Recreating broken or legacy mechanical parts by measuring physical samples into precise 3D CAD.',
    icon: RotateCcw,
  },
  {
    title: 'Rapid Prototyping',
    desc: 'Fast iterative testing of product dimensions, clearances, and ergonomics before mass production.',
    icon: Cpu,
  },
  {
    title: 'Functional Prototypes',
    desc: 'Working assemblies printed in tough PLA+ or PETG to validate real-world load and thermal fit.',
    icon: Wrench,
  },
  {
    title: 'Custom Product Development',
    desc: 'End-to-end physical product development supporting startups, D2C brands, and hardware founders.',
    icon: Lightbulb,
  },
];

const SERVICE_OPTIONS = [
  'Bulk FDM 3D Printing',
  'Industrial Part Manufacturing',
  'CAD Modelling',
  'Reverse Engineering',
  'Rapid Prototyping',
  'Functional Prototypes',
  'Custom Product Development',
  'Other Custom Requirement',
];

const OTHER_MATERIAL = 'Other / Request Consultation';

const DESIGN_AVAILABILITY_OPTIONS = [
  'I have 3D CAD / Mesh files (STL, STEP, STP, OBJ, 3MF)',
  'I have 2D technical drawings / dimension sketches',
  'I have a physical sample that needs reverse engineering',
  'I only have a concept or reference photo — need CAD modelling',
];

export default function ManufacturingClient() {
  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    email: '',
    whatsapp: '',
    serviceRequired: 'Bulk FDM 3D Printing',
    materialPreference: 'PLA+',
    estimatedQuantity: '',
    designAvailability: DESIGN_AVAILABILITY_OPTIONS[0],
    projectDescription: '',
  });

  const [formError, setFormError] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isOpened, setIsOpened] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    const emailValidationErr = getEmailValidationError(formData.email, true);
    if (emailValidationErr) {
      setEmailError(emailValidationErr);
      setFormError(emailValidationErr);
      return;
    }
    if (!formData.whatsapp.trim() || formData.whatsapp.replace(/\D/g, '').length < 8) {
      setFormError('Please enter a valid WhatsApp phone number.');
      return;
    }
    if (!formData.estimatedQuantity.trim()) {
      setFormError('Please specify an estimated quantity.');
      return;
    }
    if (!formData.projectDescription.trim()) {
      setFormError('Please describe your project requirements.');
      return;
    }

    openWhatsApp(whatsappUrl, 'manufacturing');
    setIsOpened(true);
  };

  const whatsappUrl = getManufacturingWhatsAppUrl({
    fullName: formData.fullName,
    companyName: formData.companyName,
    email: formData.email,
    phone: formData.whatsapp,
    serviceRequired: formData.serviceRequired,
    materialPreference: formData.materialPreference,
    estimatedQuantity: formData.estimatedQuantity,
    designAvailability: formData.designAvailability,
    description: formData.projectDescription,
  });

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24">
      {/* HERO SECTION */}
      <section className="px-6 sm:px-10 lg:px-16 pb-20 border-b border-[#E8DCCB]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8DCCB]/80 border border-[#D4C5B0] text-[11px] font-mono tracking-[0.2em] uppercase text-[#49392E] font-medium mb-5">
              <Factory size={12} />
              LAYER XYZ MANUFACTURING · INDIA
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#242321] leading-[1.03] mb-6">
              Your Manufacturing Partner, From CAD to Reality.
            </h1>
            <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed max-w-2xl mb-8">
              Professional 3D printing, CAD design, rapid prototyping and bulk production solutions for businesses, startups, engineers and manufacturers.
            </p>

            {/* Rate Highlight Banner */}
            <div className="inline-flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl bg-[#242321] text-[#F5F0E8] mb-8 border border-[#3B3833]">
              <div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-[#A58B70] block mb-0.5">
                  3D PRINTING RATE
                </span>
                <span className="text-xl sm:text-2xl font-sans font-bold">
                  Starting at ₹5/gram
                </span>
              </div>
              <div className="hidden sm:block w-px h-10 bg-[#3B3833]" />
              <p className="text-xs text-[#C8B89F] max-w-xs leading-relaxed">
                Pricing is subject to design complexity, material, quantity and production requirements.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#enquiry-form"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-sm"
              >
                <span>Submit Manufacturing Enquiry</span>
                <ArrowRight size={14} />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors shadow-xs"
              >
                <MessageCircle size={15} />
                <span>WhatsApp Engineering Desk</span>
              </a>
            </div>
          </div>

          {/* Engineering Reference Imagery (MakerWorld CC-licensed real prints) */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-square rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#1F1E1C] shadow-xs">
                <Image
                  src="/images/engineering-examples/cycloidal-gear-actuator.webp"
                  alt="3D printed 15:1 cycloidal gear actuator housings with fasteners and motor wiring (MakerWorld reference)"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 22vw"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 bg-[#242321]/85 backdrop-blur-xs text-[#F5F0E8] text-[10px] font-mono px-2.5 py-1 rounded-full">
                  Cycloidal Actuator
                </span>
              </div>
              <div className="relative aspect-square rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#1F1E1C] shadow-xs mt-8">
                <Image
                  src="/images/engineering-examples/geared-hinge-assortment.webp"
                  alt="Three dark grey 3D printed print-in-place geared hinges with countersunk holes (MakerWorld reference)"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 22vw"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 bg-[#242321]/85 backdrop-blur-xs text-[#F5F0E8] text-[10px] font-mono px-2.5 py-1 rounded-full">
                  Geared Hinges
                </span>
              </div>
            </div>
            <p className="mt-3 text-[10px] font-mono text-[#6F6B63] text-right">
              Illustrative MakerWorld reference prints (CC BY / CC BY-SA) ·{' '}
              <a href="#applications" className="underline underline-offset-2 hover:text-[#242321]">
                Credits
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="py-20 sm:py-24 px-6 sm:px-10 lg:px-16 border-b border-[#E8DCCB] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-2 font-medium">
              MANUFACTURING CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-semibold text-[#242321] mb-3">
              Services Built for B2B &amp; Product Teams
            </h2>
            <p className="text-sm sm:text-base text-[#6F6B63]">
              {STUDIO_INFO.productionStatement} Every project receives manual engineering review prior to printing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="bg-[#F5F0E8] p-7 rounded-3xl border border-[#E8DCCB] hover:border-[#A58B70] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#E8DCCB] text-[#242321] flex items-center justify-center mb-5">
                      <Icon size={20} />
                    </div>
                    <h3 className="text-lg font-sans font-semibold text-[#242321] mb-2">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6F6B63] leading-relaxed">
                      {service.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EXAMPLE ENGINEERING APPLICATIONS (Open-license reference gallery) */}
      <section
        id="applications"
        className="py-20 sm:py-24 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-b border-[#E8DCCB]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-2 font-medium">
              REFERENCE APPLICATIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-semibold text-[#242321] mb-3">
              What You Can Print With Us
            </h2>
            <p className="text-sm sm:text-base text-[#6F6B63] leading-relaxed">
              Examples of real 3D-printed engineering projects — geared hinges, structural brackets, mechanical vises, and robotics actuators. These photographs are Creative Commons-licensed MakerWorld reference examples, shown separately from our own studio prints above.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ENGINEERING_EXAMPLES.map((item) => (
              <figure
                key={item.id}
                className="group rounded-3xl overflow-hidden bg-[#FAF7F2] border border-[#E8DCCB] hover:border-[#A58B70] transition-colors flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#242321]">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <figcaption className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#A58B70] block mb-1">
                      {item.category}
                    </span>
                    <h3 className="text-base font-sans font-semibold text-[#242321] mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#6F6B63] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-[#E8DCCB] text-[10px] font-mono text-[#6F6B63]">
                    {item.platform}:{' '}
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 hover:text-[#242321]"
                    >
                      {item.creator}
                    </a>{' '}
                    ·{' '}
                    <a
                      href={item.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 hover:text-[#242321]"
                    >
                      {item.license}
                    </a>
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* MATERIALS & PRICING SECTION */}
      <section className="py-20 sm:py-24 px-6 sm:px-10 lg:px-16 border-b border-[#E8DCCB]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Supported Materials */}
          <div className="lg:col-span-7">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-2 font-medium">
              SUPPORTED POLYMERS
            </span>
            <h2 className="text-3xl font-sans font-semibold text-[#242321] mb-6">
              Production Materials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {STUDIO_INFO.materialsSupported.map((mat) => {
                const choice = mat.name === 'Project-Specific Filaments' ? OTHER_MATERIAL : mat.name;
                return (
                <div
                  key={mat.name}
                  onClick={() => setFormData({ ...formData, materialPreference: choice })}
                  className={`cursor-pointer sm:last:col-span-2 p-6 rounded-2xl border transition-all ${
                    formData.materialPreference === choice
                      ? 'bg-[#FAF7F2] border-[#242321] ring-1 ring-[#242321]'
                      : 'bg-white/80 border-[#E8DCCB] hover:border-[#A58B70]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-semibold text-[#242321]">{mat.name}</span>
                    <CheckCircle2
                      size={16}
                      className={
                        formData.materialPreference === choice ? 'text-[#242321]' : 'text-[#D4C5B0]'
                      }
                    />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C8275] block mb-2">
                    {mat.category}
                  </span>
                  <p className="text-xs text-[#6F6B63] leading-relaxed">{mat.desc}</p>
                </div>
                );
              })}
            </div>
          </div>

          {/* Pricing Breakdown Card */}
          <div className="lg:col-span-5 bg-[#242321] text-[#F5F0E8] rounded-3xl p-8 sm:p-10 border border-[#3B3833]">
            <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#A58B70] block mb-3">
              TRANSPARENT QUOTING
            </span>
            <h3 className="text-3xl font-sans font-semibold text-white mb-2">
              Starting at ₹5/gram
            </h3>
            <p className="text-xs sm:text-sm text-[#D4C5B0] leading-relaxed mb-6">
              Every project is quoted honestly after reviewing your CAD geometry or specifications. Pricing depends on:
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-[#F5F0E8] mb-8">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-[#A58B70] flex-shrink-0" />
                <span>Material selection (PLA, PLA+, PETG, ABS, or specialized)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-[#A58B70] flex-shrink-0" />
                <span>Part geometry, wall thickness &amp; support removal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-[#A58B70] flex-shrink-0" />
                <span>Order quantity &amp; batch volume tiers</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-[#A58B70] flex-shrink-0" />
                <span>Print duration &amp; post-processing requirements</span>
              </li>
            </ul>
            <div className="p-4 rounded-2xl bg-[#2F2D2A] border border-[#3E3B36] text-xs text-[#C8B89F]">
              <strong className="text-white block mb-1">Standard Payment Terms</strong>
              {STUDIO_INFO.paymentTerms.summary}. Delivery charges additional based on weight and pin code.
            </div>
          </div>
        </div>
      </section>

      {/* MANUFACTURING ENQUIRY FORM */}
      <section id="enquiry-form" className="py-20 sm:py-24 px-6 sm:px-10 lg:px-16 scroll-mt-24">
        <div className="max-w-4xl mx-auto bg-[#FAF7F2] rounded-3xl p-7 sm:p-12 border border-[#E8DCCB] shadow-xs">
          {isOpened ? (
            <WhatsAppNextStep
              url={whatsappUrl}
              attach="any CAD files or drawings"
              onEdit={() => setIsOpened(false)}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              <div>
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#8C8275] block mb-2">
                  CONFIDENTIAL B2B QUOTATION DESK
                </span>
                <h2 className="text-2xl sm:text-3xl font-sans font-semibold text-[#242321] mb-2">
                  Request a Manufacturing Quote
                </h2>
                <p className="text-xs sm:text-sm text-[#6F6B63]">
                  Describe what you need and we open WhatsApp with your details ready to send. Our engineering team reviews every submission manually.
                </p>
              </div>

              {formError && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Row 1: Full Name & Company Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="mfg-name" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Full Name *
                  </label>
                  <input
                    id="mfg-name"
                    type="text"
                    required
                    placeholder="e.g. Karthik Subramanian"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
                <div>
                  <label htmlFor="mfg-company" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Company Name (Optional)
                  </label>
                  <input
                    id="mfg-company"
                    type="text"
                    placeholder="e.g. Precision Robotics Pvt Ltd"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
              </div>

              {/* Row 2: Email & WhatsApp Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="mfg-email" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Email Address *
                  </label>
                  <input
                    id="mfg-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    placeholder="e.g. procurement@company.in"
                    value={formData.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, email: val });
                      if (emailError) setEmailError(getEmailValidationError(val, true));
                    }}
                    onBlur={() => setEmailError(getEmailValidationError(formData.email, true))}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'mfg-email-error' : undefined}
                    className={`w-full px-4 py-3 bg-white rounded-xl border text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 ${
                      emailError
                        ? 'border-red-400 focus:ring-red-400'
                        : 'border-[#E8DCCB] focus:ring-[#242321]'
                    }`}
                  />
                  {emailError && (
                    <p id="mfg-email-error" className="mt-1.5 text-xs text-red-600" role="alert">
                      {emailError}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="mfg-whatsapp" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    WhatsApp Number *
                  </label>
                  <input
                    id="mfg-whatsapp"
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: cleanPhoneInput(e.target.value) })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
              </div>

              {/* Row 3: Service Required, Material Preference, Estimated Quantity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="mfg-service" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Service Required *
                  </label>
                  <select
                    id="mfg-service"
                    value={formData.serviceRequired}
                    onChange={(e) => setFormData({ ...formData, serviceRequired: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mfg-material" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Material Preference *
                  </label>
                  <select
                    id="mfg-material"
                    value={formData.materialPreference}
                    onChange={(e) => setFormData({ ...formData, materialPreference: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  >
                    <option value="PLA">PLA</option>
                    <option value="PLA+">PLA+</option>
                    <option value="PETG">PETG</option>
                    <option value="ABS">ABS</option>
                    <option value={OTHER_MATERIAL}>Other / Recommend Best Material</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="mfg-qty" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Estimated Quantity *
                  </label>
                  <input
                    id="mfg-qty"
                    type="text"
                    required
                    placeholder="e.g. 5 prototypes / 150 units"
                    value={formData.estimatedQuantity}
                    onChange={(e) => setFormData({ ...formData, estimatedQuantity: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
              </div>

              {/* Row 4: Design Availability */}
              <div>
                <label htmlFor="mfg-design" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Design Availability *
                </label>
                <select
                  id="mfg-design"
                  value={formData.designAvailability}
                  onChange={(e) => setFormData({ ...formData, designAvailability: e.target.value })}
                  className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                >
                  {DESIGN_AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Row 5: Project Description */}
              <div>
                <label htmlFor="mfg-desc" className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Project Description *
                </label>
                <textarea
                  id="mfg-desc"
                  rows={4}
                  required
                  placeholder="Share part application, target dimensions, mechanical load, surface requirements, or delivery timeline..."
                  value={formData.projectDescription}
                  onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                  className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                />
              </div>

              <AttachInWhatsAppNote>
                You attach CAD files, drawings or photos in WhatsApp. We keep your files and project details
                confidential.
              </AttachInWhatsAppNote>

              {/* Submit Controls */}
              <div className="pt-4 border-t border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-sm"
                >
                  <MessageCircle size={16} />
                  <span>Continue on WhatsApp</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
