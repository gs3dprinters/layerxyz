"use client";

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { AttachInWhatsAppNote, PrivacyNote, WhatsAppNextStep, openWhatsApp } from '@/components/ui/WhatsAppForm';
import { cleanPhoneInput, getCustomProjectWhatsAppUrl, getEmailValidationError } from '@/lib/utils';
import { MessageCircle, Layers, Ruler, Sparkles, Send, FileText } from 'lucide-react';
import { MATERIALS } from '@/data/materials';

const PROCESS_STAGES = [
  {
    step: '01',
    title: 'SHARE YOUR IDEA',
    desc: 'Photograph, sketch, CAD file, 3D model or reference.',
    icon: FileText,
  },
  {
    step: '02',
    title: 'DIGITAL DEVELOPMENT',
    desc: 'The idea is prepared and refined for physical production.',
    icon: Layers,
  },
  {
    step: '03',
    title: 'CHOOSE YOUR SCALE',
    desc: 'From compact desk pieces to large sculptural statements.',
    icon: Ruler,
  },
  {
    step: '04',
    title: 'CHOOSE MATERIAL / FINISH',
    desc: 'PLA / PLA PRO+, PETG, and custom hand finishing.',
    icon: Sparkles,
  },
  {
    step: '05',
    title: 'GET A QUOTE',
    desc: 'Receive transparent pricing and production timeline.',
    icon: Send,
  },
];

const PROJECT_TYPES = [
  'Custom Portrait Sculpture',
  'Heritage / Religious Statue',
  'Personalized Name / Desk Object',
  'Statement / Large Scale Sculpture',
  'Architectural / Scale Model',
  'Prototype / Custom Object',
];

const SIZES = [
  'Miniature (Under 100mm)',
  'Desk / Display (100mm – 200mm)',
  'Substantial (200mm – 400mm)',
  'Large Format (400mm – 1000mm+)',
  'Custom Dimensions',
];

const REFERENCES = [
  '3D model file',
  'Photographs',
  'Sketch or drawing',
  'Only an idea so far',
];

const DEADLINES = ['Standard Timeline', 'Within 2–3 Weeks', 'Within 1 Month', 'Urgent Inquiry'];

export default function CustomProjectPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    projectType: '',
    reference: '',
    size: '',
    customDimensions: '',
    material: '',
    finish: '',
    quantity: '1',
    deadline: '',
    description: '',
    colorPreference: '',
    name: '',
    email: '',
    phone: '',
  });
  const [isOpened, setIsOpened] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const totalSteps = 5;

  const handleNext = () => setStep(s => Math.min(totalSteps, s + 1));
  const handlePrev = () => setStep(s => Math.max(1, s - 1));

  const whatsappUrl = getCustomProjectWhatsAppUrl({
    ...formData,
    size: formData.size === 'Custom Dimensions' ? formData.customDimensions || formData.size : formData.size,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = getEmailValidationError(formData.email, false);
    if (err) {
      setEmailError(err);
      return;
    }
    openWhatsApp(whatsappUrl, 'custom-project');
    setIsOpened(true);
  };

  const updateField = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isOpened) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] flex flex-col items-center justify-center p-6 pt-32">
        <div className="bg-white px-6 sm:px-10 rounded-3xl max-w-xl w-full border border-[#E8E5DE] shadow-sm">
          <WhatsAppNextStep
            url={whatsappUrl}
            attach={formData.reference && formData.reference !== REFERENCES[3] ? 'your files or photos' : undefined}
            onEdit={() => setIsOpened(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#171716] pt-28 sm:pt-36 pb-24 px-6 sm:px-10 lg:px-16">
      <div className="max-w-5xl mx-auto">
        {/* Editorial Header */}
        <header className="mb-16 md:mb-20 text-center max-w-3xl mx-auto">
          <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#6F6B63] block mb-3 font-medium">
            BESPOKE FABRICATION
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-semibold tracking-tight text-[#171716] mb-6 leading-[1.1]">
            BRING YOUR IDEA INTO THE REAL WORLD.
          </h1>
          <p className="text-base sm:text-lg text-[#6F6B63] leading-relaxed mb-8">
            From photographs and sketches to digital files and original concepts, we turn ideas into physical objects.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/custom-statues"
              className="px-5 py-2.5 rounded-full bg-[#171716] text-[#F4F1EA] text-xs font-mono uppercase tracking-wider hover:bg-[#2A2A28] transition-colors"
            >
              Custom Statues & Figurines (From Photos) →
            </Link>
            <Link
              href="/3d-printing"
              className="px-5 py-2.5 rounded-full bg-white text-[#171716] border border-[#171716] text-xs font-mono uppercase tracking-wider hover:bg-[#F4F1EA] transition-colors"
            >
              3D Printing Services (CAD / STL) →
            </Link>
          </div>
        </header>

        {/* 5-Stage Visual Journey */}
        <section className="mb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PROCESS_STAGES.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="p-6 rounded-2xl bg-[#FAFAF8] border border-[#E8E5DE] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono text-[#8E8B83]">{s.step}</span>
                      <Icon size={16} className="text-[#171716]" />
                    </div>
                    <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#171716] mb-2">
                      {s.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#6F6B63] leading-relaxed mt-2">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Multi-Step Commission Form Container */}
        <div className="max-w-3xl mx-auto">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex gap-2 mb-3">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1 flex-1 rounded-full transition-colors ${i + 1 <= step ? 'bg-[#181817]' : 'bg-[#E8E5DE]'}`}
                />
              ))}
            </div>
            <div className="flex justify-between items-center text-xs font-mono text-[#6F6B63] uppercase tracking-wider">
              <span>Step {step} of {totalSteps}</span>
              <span>
                {step === 1 && 'Object Type'}
                {step === 2 && 'References'}
                {step === 3 && 'Scale & Material'}
                {step === 4 && 'Details & Timeline'}
                {step === 5 && 'Contact & Summary'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 border border-[#E8E5DE] shadow-xs">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }}
              >
                {/* STEP 1 */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8B83] block mb-1">
                        STAGE 01
                      </span>
                      <h2 className="text-2xl font-sans font-semibold text-[#171716]">
                        What kind of object are you looking to create?
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PROJECT_TYPES.map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => updateField('projectType', type)}
                          className={`p-4 text-left rounded-2xl border transition-all ${
                            formData.projectType === type 
                              ? 'border-[#171716] bg-[#171716] text-[#F4F1EA] shadow-xs' 
                              : 'border-[#E8E5DE] bg-white hover:border-[#D4D0C8] text-[#171716]'
                          }`}
                        >
                          <span className="text-sm font-medium block">{type}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 2 */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8B83] block mb-1">
                        STAGE 02
                      </span>
                      <h2 className="text-2xl font-sans font-semibold text-[#171716]">
                        What can you share with us?
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {REFERENCES.map(reference => (
                        <button
                          key={reference}
                          type="button"
                          onClick={() => updateField('reference', reference)}
                          className={`p-4 text-left rounded-2xl border transition-all ${
                            formData.reference === reference
                              ? 'border-[#171716] bg-[#171716] text-[#F4F1EA] shadow-xs'
                              : 'border-[#E8E5DE] bg-white hover:border-[#D4D0C8] text-[#171716]'
                          }`}
                        >
                          <span className="text-sm font-medium block">{reference}</span>
                        </button>
                      ))}
                    </div>
                    <AttachInWhatsAppNote>
                      You attach files and photos in WhatsApp at the end. Your details are filled in for you.
                    </AttachInWhatsAppNote>
                  </div>
                )}

                {/* STEP 3 */}
                {step === 3 && (
                  <div className="space-y-8">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8B83] block mb-1">
                        STAGE 03
                      </span>
                      <h2 className="text-2xl font-sans font-semibold text-[#171716] mb-4">Scale & Dimensions</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {SIZES.map(size => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => updateField('size', size)}
                            className={`p-4 text-left rounded-2xl border transition-all ${
                              formData.size === size 
                                ? 'border-[#171716] bg-[#171716] text-[#F4F1EA] shadow-xs' 
                                : 'border-[#E8E5DE] bg-white hover:border-[#D4D0C8] text-[#171716]'
                            }`}
                          >
                            <span className="text-sm font-medium block">{size}</span>
                          </button>
                        ))}
                      </div>
                      {formData.size === 'Custom Dimensions' && (
                        <input 
                          type="text" 
                          placeholder="e.g., 250mm x 150mm x 180mm" 
                          value={formData.customDimensions}
                          onChange={(e) => updateField('customDimensions', e.target.value)}
                          className="w-full mt-3 p-4 bg-[#FAFAF8] border border-[#E8E5DE] rounded-2xl text-sm focus:outline-none focus:border-[#181817]"
                        />
                      )}
                    </div>

                    <div className="pt-6 border-t border-[#E8E5DE]">
                      <h3 className="text-lg font-sans font-semibold text-[#171716] mb-3">Material Choice</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {MATERIALS?.map((mat: any) => (
                          <button
                            key={mat.id}
                            type="button"
                            onClick={() => updateField('material', mat.name)}
                            className={`p-4 text-left rounded-2xl border transition-all flex flex-col justify-between ${
                              formData.material === mat.name 
                                ? 'border-[#171716] bg-[#171716] text-[#F4F1EA] shadow-xs' 
                                : 'border-[#E8E5DE] bg-white hover:border-[#D4D0C8] text-[#171716]'
                            }`}
                          >
                            <div>
                              <span className="text-xs font-mono uppercase tracking-wider block font-semibold mb-1">{mat.name}</span>
                              <span className={`text-xs block ${formData.material === mat.name ? 'text-[#C8B89F]' : 'text-[#6F6B63]'}`}>
                                {mat.description}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4 */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8B83] block mb-1">
                        STAGE 04
                      </span>
                      <h2 className="text-2xl font-sans font-semibold text-[#171716] mb-4">Project Parameters</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-2">Quantity</label>
                        <input 
                          type="number" 
                          min="1"
                          value={formData.quantity}
                          onChange={(e) => updateField('quantity', e.target.value)}
                          className="w-full p-3.5 bg-[#FAFAF8] border border-[#E8E5DE] rounded-2xl text-sm focus:outline-none focus:border-[#181817]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-2">Color / Finish Preference</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Natural Ivory, Matte Black, Sandstone"
                          value={formData.colorPreference}
                          onChange={(e) => updateField('colorPreference', e.target.value)}
                          className="w-full p-3.5 bg-[#FAFAF8] border border-[#E8E5DE] rounded-2xl text-sm focus:outline-none focus:border-[#181817]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-2">Timeline Expectations</label>
                      <div className="flex flex-wrap gap-2.5">
                        {DEADLINES.map(d => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => updateField('deadline', d)}
                            className={`px-4 py-2.5 rounded-full border text-xs font-mono uppercase tracking-wider transition-all ${
                              formData.deadline === d 
                                ? 'border-[#171716] bg-[#171716] text-[#F4F1EA]' 
                                : 'border-[#E8E5DE] bg-white hover:border-[#D4D0C8] text-[#171716]'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-2">Project Description</label>
                      <textarea 
                        rows={4}
                        placeholder="Detail your requirements, intended purpose, dimensions, or any specific studio finishes requested."
                        value={formData.description}
                        onChange={(e) => updateField('description', e.target.value)}
                        className="w-full p-4 bg-[#FAFAF8] border border-[#E8E5DE] rounded-2xl text-sm focus:outline-none focus:border-[#181817] resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 5 */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8B83] block mb-1">
                        STAGE 05
                      </span>
                      <h2 className="text-2xl font-sans font-semibold text-[#171716]">Your contact details</h2>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-1.5">Your Full Name</label>
                        <input 
                          type="text" 
                          value={formData.name}
                          onChange={(e) => updateField('name', e.target.value)}
                          className="w-full p-3.5 bg-[#FAFAF8] border border-[#E8E5DE] rounded-2xl text-sm focus:outline-none focus:border-[#181817]"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-1.5">Email (Optional)</label>
                          <input 
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateField('email', val);
                              if (emailError) setEmailError(getEmailValidationError(val, false));
                            }}
                            onBlur={() => setEmailError(getEmailValidationError(formData.email, false))}
                            aria-invalid={Boolean(emailError)}
                            aria-describedby={emailError ? 'custom-email-error' : undefined}
                            className={`w-full p-3.5 bg-[#FAFAF8] border rounded-2xl text-sm focus:outline-none ${
                              emailError
                                ? 'border-red-400 focus:border-red-500'
                                : 'border-[#E8E5DE] focus:border-[#181817]'
                            }`}
                          />
                          {emailError && (
                            <p id="custom-email-error" className="mt-1.5 text-xs text-red-600" role="alert">
                              {emailError}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-[#171716] mb-1.5">WhatsApp / Phone</label>
                          <input 
                            type="tel" 
                            value={formData.phone}
                            onChange={(e) => updateField('phone', cleanPhoneInput(e.target.value))}
                            className="w-full p-3.5 bg-[#FAFAF8] border border-[#E8E5DE] rounded-2xl text-sm focus:outline-none focus:border-[#181817]"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Summary box */}
                    <div className="bg-[#FAFAF8] p-5 rounded-2xl border border-[#E8E5DE] text-xs">
                      <h4 className="font-mono uppercase tracking-wider text-[#8E8B83] mb-3">Inquiry Summary</h4>
                      <div className="grid grid-cols-2 gap-2 text-[#55524B]">
                        <div><strong className="text-[#171716]">Type:</strong> {formData.projectType || 'Standard custom'}</div>
                        <div><strong className="text-[#171716]">Scale:</strong> {formData.size || 'Not specified'}</div>
                        <div><strong className="text-[#171716]">Material:</strong> {formData.material || 'To be recommended'}</div>
                        <div><strong className="text-[#171716]">Qty:</strong> {formData.quantity}</div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation buttons */}
            <div className="flex justify-between items-center mt-10 pt-6 border-t border-[#E8E5DE]">
              {step > 1 ? (
                <button 
                  type="button"
                  onClick={handlePrev}
                  className="px-6 py-3 text-xs font-mono uppercase tracking-wider text-[#171716] border border-[#E8E5DE] rounded-full hover:bg-[#FAFAF8] transition-colors"
                >
                  ← Back
                </button>
              ) : (
                <div />
              )}
              
              {step < totalSteps ? (
                <button 
                  type="button"
                  onClick={handleNext}
                  disabled={step === 1 && !formData.projectType}
                  className="px-8 py-3.5 bg-[#181817] text-[#F4F1EA] rounded-full text-xs font-mono uppercase tracking-wider hover:bg-[#2A2A28] transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
                >
                  Next Step →
                </button>
              ) : (
                <button 
                  type="button"
                  onClick={handleSubmit}
                  disabled={!formData.name || !formData.phone}
                  className="px-8 py-3.5 bg-[#181817] text-[#F4F1EA] rounded-full text-xs font-mono uppercase tracking-wider hover:bg-[#2A2A28] transition-colors disabled:opacity-40 shadow-xs flex items-center gap-2"
                >
                  <MessageCircle size={16} />
                  Continue on WhatsApp
                </button>
              )}
            </div>
            {step === totalSteps && <PrivacyNote className="mt-4 text-right" />}
          </div>
        </div>
      </div>
    </div>
  );
}
