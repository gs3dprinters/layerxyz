import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { JsonLd } from './JsonLd';
import { SERVICE_LINKS } from '@/data/service-pages';
import { breadcrumbJsonLd, faqJsonLd, type Question } from '@/lib/seo';
import { getWhatsAppUrl } from '@/lib/utils';

interface ServicePageProps {
  path: string;
  /** Short name for the breadcrumb */
  name: string;
  title: string;
  intro: string;
  whatsAppMessage: string;
  questions: Question[];
  /** Extra structured data, such as the service itself */
  structuredData?: object[];
  children: ReactNode;
}

/** Shared layout for service and price pages: heading, sections, common questions and links to the others. */
export function ServicePage({
  path,
  name,
  title,
  intro,
  whatsAppMessage,
  questions,
  structuredData = [],
  children,
}: ServicePageProps) {
  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Home', path: '' },
            { name, path },
          ]),
          faqJsonLd(questions),
          ...structuredData,
        ]}
      />
      <div className="max-w-5xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-sm text-[#6F6B63] mb-6">
          <Link href="/" className="hover:text-[#242321] underline-offset-4 hover:underline">
            Home
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span aria-current="page">{name}</span>
        </nav>
        <header className="max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05] mb-4">{title}</h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">{intro}</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <a
              href={getWhatsAppUrl(whatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#242321] text-[#F5F0E8] text-sm font-medium hover:bg-[#49392E] transition-colors"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Ask on WhatsApp
            </a>
            <Link
              href="/instant-quote"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-[#242321] text-sm font-medium hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors"
            >
              See the price of your 3D model
            </Link>
          </div>
        </header>

        {children}

        <QuestionSection questions={questions} />
        <MoreServices current={path} />
      </div>
    </div>
  );
}

export function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-16">
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-6">{title}</h2>
      {children}
    </section>
  );
}

export interface ContentItem {
  title: string;
  text: ReactNode;
}

/** Short titled paragraphs, side by side on larger screens */
export function ItemGrid({ items }: { items: ContentItem[] }) {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.title}>
          <h3 className="font-semibold mb-1.5">{item.title}</h3>
          <p className="text-[15px] text-[#5A564E] leading-relaxed">{item.text}</p>
        </div>
      ))}
    </div>
  );
}

export function StepList({ steps }: { steps: ContentItem[] }) {
  return (
    <ol className="space-y-6 max-w-3xl">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4">
          <span className="text-lg font-semibold tabular-nums text-[#8C7258]">{index + 1}</span>
          <div>
            <h3 className="font-semibold mb-1">{step.title}</h3>
            <p className="text-[15px] text-[#5A564E] leading-relaxed">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function QuestionSection({ questions }: { questions: Question[] }) {
  return (
    <ContentSection title="Common questions">
      <dl className="divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
        {questions.map(({ question, answer }) => (
          <div key={question} className="py-5">
            <dt className="font-semibold mb-1.5">{question}</dt>
            <dd className="text-[15px] text-[#5A564E] leading-relaxed max-w-3xl">{answer}</dd>
          </div>
        ))}
      </dl>
    </ContentSection>
  );
}

export function MoreServices({ current }: { current?: string }) {
  return (
    <ContentSection title="More from LAYER XYZ">
      <ServiceLinkGrid current={current} />
    </ContentSection>
  );
}

export function ServiceLinkGrid({ current }: { current?: string }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICE_LINKS.filter(({ href }) => href !== current).map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="group h-full flex flex-col rounded-3xl bg-[#FAF7F2] border border-[#E8DCCB] p-6 hover:border-[#242321] transition-colors"
          >
            <span className="flex items-center justify-between gap-4 text-lg font-semibold mb-2">
              {link.name}
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="flex-shrink-0 transition-transform group-hover:translate-x-1"
              />
            </span>
            <span className="text-sm text-[#5A564E] leading-relaxed">{link.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A link inside a sentence */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-medium text-[#242321] underline underline-offset-4">
      {children}
    </Link>
  );
}
