import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { TOOL_GUIDES } from '@/data/tool-guides';
import { FREE_TOOLS, type FreeTool } from '@/data/tools';
import { STUDIO_INFO } from '@/lib/config';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo';

interface ToolPageProps {
  slug: string;
  title: string;
  intro: string;
  /** Search engines show this under the app's name */
  description: string;
  steps: { title: string; text: string }[];
  questions: { question: string; answer: string }[];
  children: ReactNode;
}

/** Shared layout for the free tools: the tool, how to use it, and common questions. */
export function ToolPage({ slug, title, intro, description, steps, questions, children }: ToolPageProps) {
  const url = `${STUDIO_INFO.siteUrl}/tools/${slug}`;
  const group = FREE_TOOLS.find((tool) => tool.slug === slug)?.group;
  const guide = TOOL_GUIDES[slug];
  const others = FREE_TOOLS.filter((tool) => tool.slug !== slug);
  // Tools for the same kind of job first
  const related = [...others.filter((tool) => tool.group === group), ...others.filter((tool) => tool.group !== group)].slice(0, 6);
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: title,
      url,
      description,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Needs JavaScript',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' },
      publisher: { '@type': 'Organization', name: STUDIO_INFO.name, url: STUDIO_INFO.siteUrl },
    },
    faqJsonLd(questions),
    breadcrumbJsonLd([
      { name: 'Home', path: '' },
      { name: 'Free 3D printing tools', path: '/tools' },
      { name: title, path: `/tools/${slug}` },
    ]),
  ];

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
      <JsonLd data={structuredData} />
      <div className="max-w-7xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-sm text-[#6F6B63] mb-5">
          <Link href="/tools" className="hover:text-[#242321] underline-offset-4 hover:underline">
            Free tools
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span aria-current="page">{title}</span>
        </nav>
        <header className="mb-8 sm:mb-10 max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05] mb-4">{title}</h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">{intro}</p>
        </header>

        {children}

        <div className="mt-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-12 lg:gap-16">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight mb-6">How to use it</h2>
            <ol className="space-y-5">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="text-lg font-semibold tabular-nums text-[#8C7258]">{index + 1}</span>
                  <div>
                    <h3 className="font-semibold mb-1">{step.title}</h3>
                    <p className="text-sm text-[#5A564E] leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="text-2xl font-semibold tracking-tight mb-6">Common questions</h2>
            <dl className="divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
              {questions.map(({ question, answer }) => (
                <div key={question} className="py-5">
                  <dt className="font-semibold mb-1.5">{question}</dt>
                  <dd className="text-sm text-[#5A564E] leading-relaxed max-w-2xl">{answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {guide && (
          <section className="mt-20">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">{guide.title}</h2>
            <div className="grid gap-8 md:grid-cols-3">
              {guide.items.map((item) => (
                <div key={item.title}>
                  <h3 className="font-semibold mb-1.5">{item.title}</h3>
                  <p className="text-sm text-[#5A564E] leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-20 rounded-3xl bg-[#242321] text-[#F5F0E8] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight mb-2">Need it printed?</h2>
            <p className="text-sm sm:text-base text-[#D4C5B0] leading-relaxed">
              We made these tools for our own 3D printing studio in Coimbatore. Printing starts at ₹5 per gram, and we
              deliver across India.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <Link
              href="/instant-quote"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F5F0E8] text-[#242321] text-sm font-medium hover:bg-[#E8DCCB] transition-colors"
            >
              See your price
            </Link>
            <Link
              href="/3d-printing"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-[#F5F0E8]/50 text-sm font-medium hover:bg-[#3B3833] transition-colors"
            >
              Our 3D printing service
            </Link>
          </div>
        </section>

        <section className="mt-20">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="text-2xl font-semibold tracking-tight">More free tools</h2>
            <Link href="/tools" className="text-sm font-medium underline underline-offset-4 whitespace-nowrap">
              See all {FREE_TOOLS.length}
            </Link>
          </div>
          <ToolLinks tools={related} />
        </section>
      </div>
    </div>
  );
}

export function ToolLinks({ tools }: { tools: FreeTool[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <li key={tool.slug}>
          <Link
            href={tool.href}
            className="group h-full flex flex-col rounded-3xl bg-[#FAF7F2] border border-[#E8DCCB] p-6 sm:p-7 hover:border-[#242321] transition-colors"
          >
            <span className="flex items-center justify-between gap-4 text-lg font-semibold mb-2">
              {tool.name}
              <ArrowRight size={18} aria-hidden="true" className="flex-shrink-0 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="text-sm text-[#5A564E] leading-relaxed">{tool.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
