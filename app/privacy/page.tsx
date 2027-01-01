import type { ReactNode } from 'react';
import { STUDIO_INFO } from '@/lib/config';
import { STATUE_PHOTO_RETENTION_DAYS } from '@/lib/statue-photos';
import { getWhatsAppUrl } from '@/lib/utils';

export const metadata = {
  title: 'Privacy Policy',
  description:
    'What information Layer XYZ collects, how we use your photos and enquiry details, how long we keep them, and how to ask us to delete them.',
  alternates: { canonical: 'https://layerxyz.vercel.app/privacy' },
};

const COLLECTED = [
  ['Name, WhatsApp number, email (optional) and company name (optional)', 'You fill in an enquiry form and send it', 'Our WhatsApp chat with you'],
  ['Project details, size, quantity, budget and delivery city or PIN code', 'You fill in an enquiry form and send it', 'Our WhatsApp chat with you'],
  ['Reference photos for statues', 'You add them to the custom statue form. They upload as soon as you add them, before you send the enquiry', 'Private storage with Vercel, our website host'],
  ['Photos, 3D files and drawings', 'You send them to us on WhatsApp', 'Our WhatsApp chat with you'],
  ['Delivery address and order details', 'You confirm an order', 'Our order and invoice records'],
  ['Technical data such as IP address and browser type', 'You visit the website', 'Vercel, to run and protect the website'],
];

const SHARED_WITH = [
  ['WhatsApp (Meta)', 'Messages, photos and files you send us'],
  ['Vercel', 'Website hosting and uploaded statue photos'],
  ['Zoho Invoice', 'Name, contact details and order amounts for invoices'],
  ['Delivery companies', 'Name, phone number and delivery address'],
  ['Painting and finishing partners, for some statues', 'Reference photos needed for the work'],
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E5DE]">
      <h2 className="text-xl font-medium text-[#181818] mb-4">{title}</h2>
      <div className="space-y-4 text-[#5A564E] leading-relaxed">{children}</div>
    </section>
  );
}

/** A table on wide screens. On phones each row stacks, with its column name above the value. */
function Rows({ headings, rows }: { headings: string[]; rows: string[][] }) {
  const columns = headings.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2';
  return (
    <div role="table" className="text-sm border-t border-[#E8E5DE]">
      <div role="row" className={`hidden sm:grid ${columns} gap-6 py-3 border-b border-[#E8E5DE]`}>
        {headings.map((heading) => (
          <div key={heading} role="columnheader" className="font-semibold text-[#181818]">
            {heading}
          </div>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row[0]} role="row" className={`grid ${columns} gap-3 sm:gap-6 py-4 border-b border-[#E8E5DE]`}>
          {row.map((value, index) => (
            <div key={headings[index]} role="cell" className={index === 0 ? 'font-medium text-[#181818]' : undefined}>
              {index > 0 && <span className="sm:hidden block text-xs text-[#6F6B63]">{headings[index]}</span>}
              {value}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function PrivacyPage() {
  const whatsappHref = getWhatsAppUrl('Hi LAYER XYZ, I have a question about my privacy.');

  return (
    <div className="min-h-screen bg-[#F5F3EE] pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-3xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#181818] mb-4">Privacy policy</h1>
          <p className="text-sm text-[#6F6B63] mb-6">Last updated: 1 January 2027</p>
          <p className="text-lg text-[#5A564E] leading-relaxed mb-4">
            Layer XYZ is a 3D printing studio in Coimbatore, Tamil Nadu, India. We use your information to answer your
            enquiry, make your order and deliver it. We do not sell it.
          </p>
          <p className="text-[#5A564E] leading-relaxed">
            This policy covers layerxyz.vercel.app, our WhatsApp chats and our advertisements.
          </p>
        </header>

        <div className="space-y-6">
          <Section title="Information we collect">
            <Rows headings={['Information', 'When we collect it', 'Where it goes']} rows={COLLECTED} />
            <p>
              The Instant Price page and the free tools work on your 3D model or photo on your own device. The file is
              not sent to us unless you attach it on WhatsApp.
            </p>
            <p>
              Your cart is saved in your own browser so that it is there when you return. Clearing your browser data
              removes it. We do not currently use advertising or analytics cookies.
            </p>
            <p>
              We do not take payments on the website. Never send us card numbers, PINs or one-time passwords.
            </p>
          </Section>

          <Section title="Your photos">
            <p>
              We use your photos only to quote for, design and make your order. Each photo you upload gets a private link
              that is included in your WhatsApp message. Anyone who has that link can open the photo, so please do not
              forward it.
            </p>
            <p>
              If a photo shows someone else, please make sure they agree to you sharing it. If it shows a child, a parent
              or guardian must agree.
            </p>
            <p>
              We will ask you before we show your photo, or a finished piece that shows a recognisable person, on our
              website, social media or advertisements.
            </p>
          </Section>

          <Section title="Who we share information with">
            <p>We share only what each one needs:</p>
            <Rows headings={['Who', 'What they handle']} rows={SHARED_WITH} />
            <p>
              Some of these companies may store information outside India. We may also share information when the law
              requires it.
            </p>
          </Section>

          <Section title="Advertisements">
            <p>
              If you fill in a Layer XYZ form on Facebook or Instagram, Meta sends us the details you entered. We use them
              only to contact you about your enquiry.
            </p>
          </Section>

          <Section title="How long we keep information">
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-[#181818]">Photos uploaded on the website:</strong> deleted automatically{' '}
                {STATUE_PHOTO_RETENTION_DAYS} days after you upload them. Their links then stop working.
              </li>
              <li>
                <strong className="text-[#181818]">Order and invoice records:</strong> kept for as long as tax and
                accounting law requires.
              </li>
              <li>
                <strong className="text-[#181818]">WhatsApp chats and working files:</strong> kept while we need them for
                your enquiry, order or after-sales help.
              </li>
            </ul>
          </Section>

          <Section title="Your choices">
            <p>You can ask us to:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>tell you what information we hold about you</li>
              <li>correct or update it</li>
              <li>delete it, unless the law requires us to keep it</li>
              <li>stop using it, or stop contacting you</li>
            </ul>
            <p>
              We may ask a question to confirm who you are. We will reply within 30 days. If we stop using your
              information during an order, we may not be able to complete it.
            </p>
          </Section>

          <Section title="Contact us">
            <p>
              For privacy questions, requests or complaints, message the Layer XYZ team on WhatsApp:{' '}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#181818] underline underline-offset-4 whitespace-nowrap"
              >
                {STUDIO_INFO.phoneDisplay}
              </a>
              . If we do not resolve your complaint, you may be able to take it to the Data Protection Board of India.
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>We will post any changes on this page and update the date at the top.</p>
          </Section>
        </div>
      </div>
    </div>
  );
}
