import type { Metadata } from 'next';
import { ToolLinks } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';

const title = 'Free 3D Printing Tools: STL Splitter, Hollower and Price Calculator';
const description =
  'Free STL tools that run in your browser. Split large models to fit your printer, hollow solid models, and see what a 3D print costs. No sign-up.';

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
        <ToolLinks />
      </div>
    </div>
  );
}
