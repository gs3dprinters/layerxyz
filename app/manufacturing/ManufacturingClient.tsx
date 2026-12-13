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
  UploadCloud,
  FileCode,
  X,
  Lock,
  ArrowRight,
  MessageCircle,
  Check,
  AlertCircle,
} from 'lucide-react';
import { STUDIO_INFO } from '@/lib/config';
import { getManufacturingWhatsAppUrl } from '@/lib/utils';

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

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    referenceId: string;
    emailDelivered: boolean;
    message: string;
    oversizedFile?: boolean;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!STUDIO_INFO.acceptedUploadFormats.includes(ext)) {
      setFileError(
        `Unsupported format (${ext}). Supported: STL, STEP, STP, OBJ, 3MF, ZIP, PDF, PNG, JPG, WEBP.`
      );
      e.target.value = '';
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setFileError('Maximum file size is 100MB. Larger assemblies can be shared via drive link or WhatsApp.');
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFileError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setFormError('Please enter a valid business or contact email address.');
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

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('enquiryType', 'manufacturing');
      payload.append('fullName', formData.fullName.trim());
      payload.append('companyName', formData.companyName.trim());
      payload.append('email', formData.email.trim());
      payload.append('whatsapp', formData.whatsapp.trim());
      payload.append('serviceRequired', formData.serviceRequired);
      payload.append('materialPreference', formData.materialPreference);
      payload.append('estimatedQuantity', formData.estimatedQuantity.trim());
      payload.append('designAvailability', formData.designAvailability);
      payload.append('projectDescription', formData.projectDescription.trim());

      const isOversized = Boolean(selectedFile && selectedFile.size > 4 * 1024 * 1024);
      if (selectedFile) {
        payload.append(
          'attachedFileName',
          `${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)`
        );
        if (!isOversized) {
          payload.append('file', selectedFile);
        }
      }

      const res = await fetch('/api/manufacturing-enquiry', {
        method: 'POST',
        body: payload,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.message || 'Submission failed. Please check your inputs or use WhatsApp.');
        setIsSubmitting(false);
        return;
      }

      try {
        const stored = JSON.parse(localStorage.getItem('layerxyz-manufacturing-enquiries') || '[]');
        stored.push({
          ...formData,
          referenceId: data.referenceId,
          fileName: selectedFile?.name || null,
          submittedAt: new Date().toISOString(),
        });
        localStorage.setItem('layerxyz-manufacturing-enquiries', JSON.stringify(stored));
      } catch {
        // Ignore storage errors
      }

      setSubmissionResult({
        referenceId: data.referenceId,
        emailDelivered: Boolean(data.emailDelivered),
        message: data.message,
        oversizedFile: isOversized,
      });
    } catch {
      setFormError('Network error submitting form. Please retry or send your details via WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappUrl = getManufacturingWhatsAppUrl({
    referenceId: submissionResult?.referenceId,
    fullName: formData.fullName,
    companyName: formData.companyName,
    serviceRequired: formData.serviceRequired,
    materialPreference: formData.materialPreference,
    estimatedQuantity: formData.estimatedQuantity,
    designAvailability: formData.designAvailability,
    description: formData.projectDescription,
    fileName: selectedFile?.name,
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

          {/* Real Component Imagery */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#FAF7F2]">
              <Image
                src="/images/studio/industrial-vent-component.webp"
                alt="Precision slotted functional 3D printed vent component"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 22vw"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono px-2.5 py-1 rounded-full">
                Functional Vent Part
              </span>
            </div>
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-[#D4C5B0] bg-[#FAF7F2] mt-6">
              <Image
                src="/images/studio/prolet-custom-cap.webp"
                alt="Custom multi-color branded lid manufactured at Layer XYZ"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 22vw"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 bg-[#242321]/85 text-[#F5F0E8] text-[10px] font-mono px-2.5 py-1 rounded-full">
                Branded Enclosure Cap
              </span>
            </div>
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
              {STUDIO_INFO.materialsSupported.map((mat) => (
                <div
                  key={mat.name}
                  onClick={() => setFormData({ ...formData, materialPreference: mat.name })}
                  className={`cursor-pointer p-6 rounded-2xl border transition-all ${
                    formData.materialPreference === mat.name
                      ? 'bg-[#FAF7F2] border-[#242321] ring-1 ring-[#242321]'
                      : 'bg-white/80 border-[#E8DCCB] hover:border-[#A58B70]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-semibold text-[#242321]">{mat.name}</span>
                    <CheckCircle2
                      size={16}
                      className={
                        formData.materialPreference === mat.name ? 'text-[#242321]' : 'text-[#D4C5B0]'
                      }
                    />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C8275] block mb-2">
                    {mat.category}
                  </span>
                  <p className="text-xs text-[#6F6B63] leading-relaxed">{mat.desc}</p>
                </div>
              ))}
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
                <span>Material selection (PLA, PLA+, PETG, or specialized)</span>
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
          {submissionResult ? (
            <div className="text-center py-8 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-full bg-[#242321] text-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
                <Check size={28} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#A58B70] block mb-2 font-semibold">
                REFERENCE ID: {submissionResult.referenceId}
              </span>
              <h2 className="text-3xl font-sans font-semibold text-[#242321] mb-4">
                Manufacturing Enquiry Submitted
              </h2>
              <p className="text-sm text-[#5A564E] leading-relaxed mb-6">
                {submissionResult.message}
              </p>
              {submissionResult.oversizedFile && selectedFile && (
                <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-left">
                  <strong>Large CAD File Note:</strong> Your file (<code>{selectedFile.name}</code>) exceeds 4MB direct web attachment limits, so we logged its name and specs with your enquiry. Please tap below to share the CAD file directly via WhatsApp or cloud link.
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-colors shadow-sm"
                >
                  <MessageCircle size={16} />
                  <span>Follow Up / Send Files on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmissionResult(null)}
                  className="inline-flex items-center justify-center px-6 py-4 rounded-full border border-[#D4C5B0] text-xs font-mono uppercase tracking-wider text-[#242321] hover:border-[#242321] transition-colors"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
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
                  Submit CAD files, technical drawings, or component requirements below. Our engineering team reviews every submission manually.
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
                    required
                    placeholder="e.g. procurement@company.in"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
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
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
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
                    <option value="Other / Request Consultation">Other / Recommend Best Material</option>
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

              {/* Row 6: Secure File Upload */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Upload 3D CAD Files, Technical Drawings or Reference Images (Optional)
                </label>

                {selectedFile ? (
                  <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-[#E8DCCB]">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileCode size={22} className="text-[#242321] flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="text-sm font-semibold text-[#242321] block truncate">
                          {selectedFile.name}
                        </span>
                        <span className="text-xs text-[#6F6B63]">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                          {selectedFile.size > 4 * 1024 * 1024
                            ? ' — Exceeds 4MB web upload limit; metadata logs on submit and file can be sent via WhatsApp'
                            : ' — Ready for confidential attachment'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="p-2 text-[#6F6B63] hover:text-red-600 transition-colors flex-shrink-0"
                      aria-label="Remove uploaded file"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-7 bg-white rounded-2xl border-2 border-dashed border-[#D4C5B0] hover:border-[#242321] transition-colors cursor-pointer text-center">
                    <UploadCloud size={28} className="text-[#8C8275] mb-2" />
                    <span className="text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold">
                      Select CAD File or Drawing
                    </span>
                    <span className="text-[11px] text-[#6F6B63] mt-1">
                      Supported: STL, STEP, STP, OBJ, 3MF, PDF, PNG, JPG, WEBP, ZIP
                    </span>
                    <input
                      type="file"
                      accept=".stl,.step,.stp,.obj,.3mf,.zip,.pdf,.png,.jpg,.jpeg,.webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}

                {fileError && (
                  <p className="text-xs text-red-600 mt-2">{fileError}</p>
                )}

                {/* Confidentiality & Privacy Notice */}
                <div className="mt-3 p-3.5 rounded-xl bg-white/70 border border-[#E8DCCB] flex items-start gap-2.5 text-[11px] text-[#6F6B63] leading-relaxed">
                  <Lock size={14} className="text-[#242321] mt-0.5 flex-shrink-0" />
                  <span>
                    <strong className="text-[#242321]">Confidential Project File Privacy:</strong> Your CAD files, drawings, and project specifications are treated as strictly confidential. Uploaded files are never stored in public folders or exposed publicly, and are reviewed exclusively by our studio engineering desk.
                  </span>
                </div>
              </div>

              {/* Submit Controls */}
              <div className="pt-4 border-t border-[#E8DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors shadow-sm disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Submitting Confidentially...' : 'Submit Manufacturing Enquiry'}</span>
                  <ArrowRight size={14} />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 text-xs font-mono text-[#242321] hover:text-[#49392E] transition-colors"
                >
                  <MessageCircle size={15} className="text-[#25D366]" />
                  <span>Or chat directly on WhatsApp →</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
