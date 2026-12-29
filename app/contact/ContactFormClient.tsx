'use client';

import { useState } from 'react';
import { MessageCircle, AlertCircle } from 'lucide-react';
import { PrivacyNote, WhatsAppNextStep, openWhatsApp } from '@/components/ui/WhatsAppForm';
import { cleanPhoneInput, getEmailValidationError, getWhatsAppUrl } from '@/lib/utils';

export default function ContactFormClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [topic, setTopic] = useState('Custom Statue / Product Enquiry');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isOpened, setIsOpened] = useState(false);

  const whatsappUrl = getWhatsAppUrl(
    [
      `Hi LAYER XYZ, I have an enquiry about: ${topic}`,
      '',
      message.trim(),
      '',
      `• Name: ${name.trim()}`,
      `• Contact number: ${whatsapp.trim()}`,
      ...(email.trim() ? [`• Email: ${email.trim()}`] : []),
    ].join('\n')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid WhatsApp phone number.');
      return;
    }
    const emailValidationErr = getEmailValidationError(email, false);
    if (emailValidationErr) {
      setEmailError(emailValidationErr);
      setErrorMsg(emailValidationErr);
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please write your message or enquiry.');
      return;
    }

    openWhatsApp(whatsappUrl, 'contact');
    setIsOpened(true);
  };

  if (isOpened) {
    return (
      <div className="bg-[#FAF7F2] p-8 sm:p-10 rounded-3xl border border-[#E8DCCB]">
        <WhatsAppNextStep url={whatsappUrl} onEdit={() => setIsOpened(false)} />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FAF7F2] p-7 sm:p-10 rounded-3xl border border-[#E8DCCB] space-y-6"
      noValidate
    >
      <div>
        <h2 className="text-2xl font-sans font-semibold text-[#242321] mb-1">
          Send a Direct Message
        </h2>
        <p className="text-xs sm:text-sm text-[#6F6B63]">
          Reach out for store orders, custom sculptures, or industrial 3D printing queries.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
            Name *
          </label>
          <input
            type="text"
            required
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#242321]"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
            WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            placeholder="+91 ..."
            value={whatsapp}
            onChange={(e) => setWhatsapp(cleanPhoneInput(e.target.value))}
            className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#242321]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
            Email (Optional)
          </label>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              const val = e.target.value;
              setEmail(val);
              if (emailError) setEmailError(getEmailValidationError(val, false));
            }}
            onBlur={() => setEmailError(getEmailValidationError(email, false))}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'contact-email-error' : undefined}
            className={`w-full px-4 py-3 bg-white rounded-xl border text-sm focus:outline-none focus:ring-2 ${
              emailError
                ? 'border-red-400 focus:ring-red-400'
                : 'border-[#E8DCCB] focus:ring-[#242321]'
            }`}
          />
          {emailError && (
            <p id="contact-email-error" className="mt-1.5 text-xs text-red-600" role="alert">
              {emailError}
            </p>
          )}
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
            Enquiry Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#242321]"
          >
            <option value="Custom Statue / Product Enquiry">Custom Statue / Product Enquiry</option>
            <option value="Industrial Manufacturing / Bulk 3D Printing">Industrial Manufacturing / Bulk 3D Printing</option>
            <option value="CAD Design & Prototyping">CAD Design &amp; Prototyping</option>
            <option value="Order Support">Existing Order Support</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-[#242321] font-semibold mb-2">
          Message *
        </label>
        <textarea
          rows={4}
          required
          placeholder="Tell us about your project, product, or requirements..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#242321]"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors"
      >
        <MessageCircle size={16} />
        <span>Continue on WhatsApp</span>
      </button>
      <PrivacyNote className="mt-4" />
    </form>
  );
}
