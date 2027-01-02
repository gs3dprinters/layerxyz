import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { ItemGrid, QuestionSection, ContentSection, TextLink } from '@/components/seo/ServicePage';
import { ToolLinks } from '@/components/tools/ToolPage';
import { FREE_TOOLS, TOOL_GROUPS } from '@/data/tools';
import { STUDIO_INFO } from '@/lib/config';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo';

const title = 'Free 3D Printing Tools: STL Viewer, Converter, Splitter and More';
const description =
  'Free tools that run in your browser. Check, measure, split, hollow and convert 3D models, turn photos into lithophanes, and see what a print costs. No sign-up.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools` },
  openGraph: { title, description, url: `${STUDIO_INFO.siteUrl}/tools`, images: ['/images/tools/stl-splitter.png'] },
};

const QUESTIONS = [
  {
    question: 'Are the tools really free?',
    answer: 'Yes. There is no sign-up, no trial and no watermark. We run a 3D printing studio and made them to help people print.',
  },
  {
    question: 'Are my files uploaded?',
    answer:
      'No. The tools run in your own browser, so your model or photo stays on your device. We only see it if you send it to us.',
  },
  {
    question: 'Which files can I use?',
    answer:
      'Most tools open STL, 3MF and OBJ files. The converters and the lithophane generator list their own formats on the page.',
  },
  {
    question: 'Do they work on a phone?',
    answer: 'Yes, in current browsers. Large models open faster and are easier to turn on a computer.',
  },
  {
    question: 'Can I use the results for paid work?',
    answer:
      'Yes, as far as we are concerned. If the model came from someone else, check the licence they gave it.',
  },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Home', path: '' },
            { name: 'Free 3D printing tools', path: '/tools' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Free 3D printing tools',
            itemListElement: FREE_TOOLS.map((tool, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: tool.name,
              url: `${STUDIO_INFO.siteUrl}${tool.href}`,
            })),
          },
          faqJsonLd(QUESTIONS),
        ]}
      />
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05] mb-4">
            Free 3D printing tools
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">
            Get your model ready to print. These run in your browser, so your files stay on your device and you don’t
            need an account.
          </p>
        </header>
        <div className="space-y-12">
          {TOOL_GROUPS.map((group) => (
            <section key={group}>
              <h2 className="text-xl font-semibold tracking-tight mb-4">{group}</h2>
              <ToolLinks tools={FREE_TOOLS.filter((tool) => tool.group === group)} />
            </section>
          ))}
        </div>
        <ContentSection title="Which tool do you need?">
          <ItemGrid
            items={[
              {
                title: 'The model is too big for the printer',
                text: (
                  <>
                    Cut it into parts with the <TextLink href="/tools/stl-splitter">STL splitter</TextLink>.
                  </>
                ),
              },
              {
                title: 'You don’t know if it will print',
                text: (
                  <>
                    Run the <TextLink href="/tools/printability-checker">printability checker</TextLink> to find thin
                    walls, overhangs and holes.
                  </>
                ),
              },
              {
                title: 'The file is too large to open or send',
                text: (
                  <>
                    Make it smaller with the <TextLink href="/tools/stl-compressor">STL compressor</TextLink>.
                  </>
                ),
              },
              {
                title: 'You need to edit it in CAD',
                text: (
                  <>
                    Turn it into a solid with the <TextLink href="/tools/stl-to-step">STL to STEP converter</TextLink>.
                  </>
                ),
              },
            ]}
          />
        </ContentSection>
        <QuestionSection questions={QUESTIONS} />
      </div>
    </div>
  );
}
