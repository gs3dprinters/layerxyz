import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import FilamentClient from './FilamentClient';

const title = 'Free 3D Printer Filament Calculator: Grams, Metres and Cost';
const description =
  'Convert 3D printer filament between grams and metres, work out what a print costs, and check what is left on a spool. For PLA, PETG, ABS, TPU and more. Free, no sign-up.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/filament-calculator` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/filament-calculator`,
    images: ['/images/tools/filament-calculator.png'],
  },
};

const STEPS = [
  { title: 'Choose what you want to know', text: 'What a print uses, or what is left on a spool.' },
  { title: 'Fill in your numbers', text: 'Your slicer shows the weight and length of a print. Add the spool price to see the cost.' },
  { title: 'Pick your filament', text: 'Each material has its own density, so the same length weighs a different amount.' },
];

const QUESTIONS = [
  {
    question: 'How many metres are in 1 kg of PLA?',
    answer:
      'About 335 m of 1.75 mm filament, or about 126 m of 2.85 mm filament, at a density of 1.24 g/cm³.',
  },
  {
    question: 'How do I find out what is left on a spool?',
    answer:
      'Weigh the spool on a kitchen scale, then take away the weight of an empty one. Some makers print the empty weight on the spool or list it on their website.',
  },
  {
    question: 'Why does my slicer show a slightly different length?',
    answer:
      'Brands use slightly different densities. Choose “Other” and type the density from your filament’s data sheet to match it.',
  },
  {
    question: 'What should I add for waste?',
    answer:
      'For single-colour prints, 5% covers most failed starts and purge lines. Printing in several colours can waste much more, so use the figure from your slicer.',
  },
  {
    question: 'Does the cost include electricity?',
    answer:
      'No, only the filament. Power, printer wear, failed prints and your time come on top.',
  },
];

export default function FilamentCalculatorPage() {
  return (
    <ToolPage
      slug="filament-calculator"
      title="Filament Calculator"
      intro="Turn grams into metres, work out what a print costs, and check what is left on a spool. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <FilamentClient />
    </ToolPage>
  );
}
