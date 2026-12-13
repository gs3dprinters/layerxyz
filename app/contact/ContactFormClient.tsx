'use client';

import { useState } from 'react';
import { ArrowRight, Check, MessageCircle, AlertCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/utils';

export default function ContactFormClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [topic, setTopic] = useState('Custom Statue / Product Enquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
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
    if (!message.trim()) {
      setErrorMsg('Please write your message or enquiry.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('enquiryType', 'contact');
      payload.append('fullName', name.trim());
      payload.append('email', email.trim());
      payload.append('whatsapp', whatsapp.trim());
      payload.append('serviceRequired', topic);
      payload.append('projectDescription', message.trim());

      const res = await fetch('/api/manufacturing-enquiry', {
        method: 'POST',
        body: payload,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to submit. Please try WhatsApp.');
        return;
      }
      setSubmittedRef(data.referenceId);
    } catch {
      setErrorMsg('Network issue. Please use WhatsApp directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[#FAF7F2] p-8 sm:p-10 rounded-3xl border border-[#E8DCCB] text-center">
        <div className="w-12 h-12 rounded-full bg-[#242321] text-[#F5F0E8] flex items-center justify-center mx-auto mb-4">
          <Check size={22} />
        </div>
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#A58B70] block mb-1">
          REF: {submittedRef}
        </span>
        <h3 className="text-2xl font-sans font-semibold text-[#242321] mb-2">
          Message Sent
        </h3>
        <p className="text-sm text-[#6F6B63] mb-6">
          Thank you, {name}. Our studio will respond shortly via WhatsApp or email.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <a
            href={getWhatsAppUrl(
              `Hi LAYER XYZ (Ref: ${submittedRef}), regarding "${topic}": ${message}`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#25D366] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#20ba59]"
          >
            <MessageCircle size={15} />
            <span>Continue on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmittedRef('');
              setMessage('');
            }}
            className="px-6 py-3 rounded-full border border-[#D4C5B0] text-xs font-mono uppercase tracking-wider text-[#242321]"
          >
            Send Another Message
          </button>
        </div>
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
            onChange={(e) => setWhatsapp(e.target.value)}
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
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 bg-white rounded-xl border border-[#E8DCCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#242321]"
          />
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
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#242321] text-[#F5F0E8] text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors disabled:opacity-60"
      >
        <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
        <ArrowRight size={14} />
      </button>
    </form>
  );
}
