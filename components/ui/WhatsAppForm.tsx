'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { MessageCircle, Paperclip } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

/** Opens a filled-in WhatsApp chat. Call it straight from the submit handler so browsers allow it. */
export function openWhatsApp(url: string, source: string) {
  trackEvent('whatsapp_click', { source });
  const chat = window.open(url, '_blank');
  if (chat) chat.opener = null;
}

/** Tells the customer where to add files. A WhatsApp link can carry text only. */
export function AttachInWhatsAppNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-4 rounded-2xl bg-white border border-[#E8DCCB] flex items-start gap-3 text-sm text-[#5A564E] leading-relaxed">
      <Paperclip size={18} className="mt-0.5 flex-shrink-0 text-[#242321]" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

/** Sits beside a form's send button. Opens in a new tab so a half-filled form is not lost. */
export function PrivacyNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-[#6F6B63] leading-relaxed ${className}`}>
      See how we use your details in our{' '}
      <Link
        href="/privacy"
        target="_blank"
        className="text-[#242321] underline underline-offset-4 hover:no-underline"
      >
        privacy policy
      </Link>
      .
    </p>
  );
}

/** Shown after a form opens WhatsApp. Nothing has reached the studio until the customer presses send. */
export function WhatsAppNextStep({
  url,
  attach,
  onEdit,
}: {
  url: string;
  attach?: string;
  onEdit: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <div ref={ref} tabIndex={-1} role="status" className="text-center py-8 max-w-lg mx-auto outline-none">
      <div className="w-16 h-16 rounded-full bg-[#25D366] text-white flex items-center justify-center mx-auto mb-6">
        <MessageCircle size={28} aria-hidden="true" />
      </div>
      <h2 className="text-3xl font-sans font-semibold text-[#242321] mb-4">Now press send in WhatsApp</h2>
      <p className="text-sm text-[#5A564E] leading-relaxed mb-8">
        Your details are filled in for you{attach ? `. Send the message, then attach ${attach}` : ''}. We
        receive your enquiry only after you press send. If WhatsApp did not open, use the button below.
      </p>
      <div className="space-y-3">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#242321] text-[#F5F0E8] font-semibold rounded-full hover:bg-[#49392E] transition-colors"
        >
          <MessageCircle size={18} aria-hidden="true" />
          Open WhatsApp
        </a>
        <button
          type="button"
          onClick={onEdit}
          className="w-full px-6 py-3 text-sm text-[#5A564E] hover:text-[#242321] underline-offset-4 hover:underline"
        >
          Change my details
        </button>
      </div>
    </div>
  );
}
