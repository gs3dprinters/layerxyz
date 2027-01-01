import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import InfillClient from './InfillClient';

const title = 'Free 3D Print Infill Calculator: Weight and Cost by Infill %';
const description =
  'See how infill changes the weight, filament length and cost of your own 3D model, from 5% to 100%. Works with STL, 3MF and OBJ files. Free, no sign-up, nothing uploaded.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/infill-calculator` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/infill-calculator`,
    images: ['/images/tools/infill-calculator.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file and set its size.' },
  { title: 'Choose the infill', text: 'Move the slider, or start from what the print is for.' },
  { title: 'Compare', text: 'The table shows weight and filament at every infill. Add your filament price to see the cost.' },
];

const QUESTIONS = [
  {
    question: 'What infill should I use?',
    answer:
      'About 15% suits display pieces and statues, 30% suits everyday parts, and 50% suits parts that carry a load. Few prints gain much from more than that.',
  },
  {
    question: 'Does more infill make a print stronger?',
    answer:
      'Yes, but often less than extra walls do. If a part needs to be tough, try 3 or 4 walls before you go far above 50% infill.',
  },
  {
    question: 'Why does doubling the infill not double the weight?',
    answer:
      'Walls and the solid top and bottom layers weigh the same at any infill. On small or thin models they are most of the print.',
  },
  {
    question: 'How accurate is the weight?',
    answer:
      'It is an estimate for 0.20 mm layers, 2 walls and tree supports. Your slicer knows your exact settings, so trust its number for the final weight.',
  },
  {
    question: 'Is my file uploaded anywhere?',
    answer:
      'No. The sums are done in your own browser and your file stays on your device.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function InfillCalculatorPage() {
  return (
    <ToolPage
      slug="infill-calculator"
      title="Infill Calculator"
      intro="See what each infill percentage does to the weight, filament and cost of your own model. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <InfillClient />
    </ToolPage>
  );
}
