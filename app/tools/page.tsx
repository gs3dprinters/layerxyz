import type { Metadata } from 'next';
import { ToolLinks } from '@/components/tools/ToolPage';
import { FREE_TOOLS, TOOL_GROUPS } from '@/data/tools';
import { STUDIO_INFO } from '@/lib/config';

const title = 'Free 3D Printing Tools: STL Viewer, Converter, Splitter and More';
const description =
  'Free tools that run in your browser. Check, measure, merge, split and convert 3D models, turn photos into lithophanes, and work out filament, infill and print costs. No sign-up.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools` },
  openGraph: { title, description, url: `${STUDIO_INFO.siteUrl}/tools`, images: ['/images/tools/stl-splitter.png'] },
};

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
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
      </div>
    </div>
  );
}
