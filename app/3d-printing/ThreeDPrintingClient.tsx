'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  UploadCloud,
  Check,
  ArrowRight,
  MessageCircle,
  Cpu,
  ShieldCheck,
  FileCode,
  X,
  Lock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { getPrintingQuoteWhatsAppUrl } from '@/lib/utils';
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

export default function ThreeDPrintingClient() {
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

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    referenceId: string;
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
        `Unsupported file format (${ext}). Supported: STL, STEP, STP, OBJ, 3MF, ZIP, PDF, PNG, JPG, WEBP.`
      );
      e.target.value = '';
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setFileError('File exceeds 100MB. Please share large archives directly via WhatsApp or cloud link.');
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

    if (!formData.name.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 8) {
      setFormError('Please enter a valid WhatsApp contact number.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('enquiryType', '3d-printing');
      payload.append('fullName', formData.name.trim());
      payload.append('whatsapp', formData.phone.trim());
      payload.append('email', formData.email.trim());
      payload.append('serviceRequired', 'FDM 3D Printing Service');
      payload.append('materialPreference', formData.material);
      payload.append('estimatedQuantity', formData.quantity.trim() || '1');
      payload.append(
        'projectDescription',
        `Dimensions: ${formData.dimensions || 'Not specified'} | Timeline: ${formData.deadline} | Notes: ${
          formData.notes || 'None'
        }`
      );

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
        setFormError(data.message || 'Unable to submit request right now. Please try WhatsApp.');
        setIsSubmitting(false);
        return;
      }

      setSubmissionResult({
        referenceId: data.referenceId,
        message: data.message,
        oversizedFile: isOversized,
      });
    } catch {
      setFormError('Network issue submitting request. Please contact us on WhatsApp directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const generatedWhatsAppUrl = getPrintingQuoteWhatsAppUrl({
    name: formData.name,
    fileType: selectedFile ? selectedFile.name : '3D files ready to share',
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
            3D PRINTING SERVICES
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed mb-8">
            Precision FDM 3D printing designed and produced in our Tiruppur studio. Upload your 3D models or CAD files for single prototypes or scalable batch runs.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VERIFIED_FDM_MATERIALS.map((mat) => (
              <button
                type="button"
                key={mat.name}
                onClick={() => setFormData({ ...formData, material: mat.name })}
                className={`text-left rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between ${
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
          {submissionResult ? (
            <div className="text-center py-8 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full bg-[#242321] text-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
                <Check size={28} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#A58B70] block mb-2 font-semibold">
                REFERENCE ID: {submissionResult.referenceId}
              </span>
              <h2 className="text-3xl font-sans font-semibold text-[#242321] mb-4">
                Quotation Request Logged
              </h2>
              <p className="text-sm text-[#5A564E] leading-relaxed mb-6">
                Thank you, <strong>{formData.name}</strong>. Your request for <strong>{formData.quantity}</strong> unit(s) in <strong>{formData.material}</strong> has been logged for review.
              </p>
              {submissionResult.oversizedFile && selectedFile && (
                <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-left">
                  <strong>Large File Note:</strong> <code>{selectedFile.name}</code> exceeds the 4MB web upload limit, so we recorded its filename. Please use WhatsApp below to send the heavy CAD file directly.
                </div>
              )}

              <div className="space-y-3">
                <a
                  href={generatedWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#25D366] text-white font-medium rounded-full text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59] transition-all shadow-sm"
                >
                  <MessageCircle size={18} />
                  <span>Send Files &amp; Confirm on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setSubmissionResult(null)}
                  className="w-full inline-flex items-center justify-center px-6 py-3 text-xs font-mono text-[#6F6B63] hover:text-[#242321] transition-colors"
                >
                  Submit another quotation request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              <div>
                <h2 className="text-2xl font-sans font-semibold text-[#242321] mb-2">
                  Request a 3D Printing Quotation
                </h2>
                <p className="text-xs sm:text-sm text-[#6F6B63]">
                  Attach your 3D model or dimensions. All quotes are reviewed manually before production based on weight, geometry, material, and finishing needs.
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
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="name@company.in"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm text-[#242321] placeholder-[#A8A49C] focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                </div>
              </div>

              {/* Secure File Attachment Upload */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
                  Attach 3D Model (.STL, .3MF, .STEP, .STP, .OBJ, .ZIP)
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
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="p-1.5 text-[#6F6B63] hover:text-red-600 transition-colors"
                      aria-label="Remove file"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-7 bg-white rounded-2xl border-2 border-dashed border-[#D4C5B0] hover:border-[#242321] transition-colors cursor-pointer text-center">
                    <UploadCloud size={28} className="text-[#8C8275] mb-2" />
                    <span className="text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold">
                      Click to browse your 3D model or drawing
                    </span>
                    <span className="text-[11px] text-[#6F6B63] mt-1">
                      STL, 3MF, STEP, STP, OBJ, PDF, PNG, JPG, or ZIP archive
                    </span>
                    <input
                      type="file"
                      accept=".stl,.3mf,.step,.stp,.obj,.zip,.pdf,.png,.jpg,.jpeg,.webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}

                {fileError && <p className="text-xs text-red-600 mt-2">{fileError}</p>}

                <div className="mt-3 p-3.5 rounded-xl bg-white/70 border border-[#E8DCCB] flex items-start gap-2.5 text-[11px] text-[#6F6B63]">
                  <Lock size={14} className="text-[#242321] mt-0.5 flex-shrink-0" />
                  <span>
                    Uploaded project files remain strictly private for quotation and print feasibility review and are never exposed publicly.
                  </span>
                </div>
              </div>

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
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#242321] text-[#F5F0E8] font-medium hover:bg-[#49392E] transition-all rounded-full text-xs font-mono uppercase tracking-wider shadow-sm disabled:opacity-60"
                >
                  <Cpu size={14} />
                  <span>{isSubmitting ? 'Submitting Request...' : 'Request a Quote'}</span>
                  <ArrowRight size={14} />
                </button>

                <a
                  href={generatedWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 text-xs font-mono text-[#242321] hover:text-[#49392E]"
                >
                  <MessageCircle size={15} className="text-[#25D366]" />
                  <span>Discuss directly on WhatsApp →</span>
                </a>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
