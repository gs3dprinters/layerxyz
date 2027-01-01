import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import CheckerClient from './CheckerClient';

const title = 'Free 3D Model Printability Checker for STL, 3MF and OBJ';
const description =
  'Check a 3D model before you print it. Finds thin walls, overhangs, holes, loose pieces and size problems, and shows them on the model. Free, no sign-up, nothing uploaded.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/printability-checker` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/printability-checker`,
    images: ['/images/tools/printability-checker.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file. The check starts by itself.' },
  { title: 'Set your printer and nozzle', text: 'The limits for size and wall thickness change to match.' },
  { title: 'Fix what matters', text: 'Red crosses come first. Coloured areas on the model show where to look.' },
];

const QUESTIONS = [
  {
    question: 'Does a clean result mean my print will work?',
    answer:
      'It means the model has none of the problems this tool looks for. Your material, settings and printer still matter, so look at the sliced layers before you start.',
  },
  {
    question: 'How thin is too thin?',
    answer:
      'As a rule, a wall should be at least two nozzle widths, so 0.8 mm for a 0.4 mm nozzle. Thinner walls may print weak or not at all.',
  },
  {
    question: 'What counts as an overhang?',
    answer:
      'Any surface that leans out more than 45° from upright. Many printers manage a little more, and short bridges between two sides often print without supports.',
  },
  {
    question: 'Does it work for resin printing?',
    answer:
      'Partly. Holes, size and loose pieces matter for both. The wall and overhang limits here are meant for filament printers.',
  },
  {
    question: 'Is my file uploaded anywhere?',
    answer:
      'No. The check runs in your own browser and your file stays on your device.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function PrintabilityCheckerPage() {
  return (
    <ToolPage
      slug="printability-checker"
      title="3D Model Printability Checker"
      intro="Find out what could go wrong before you print, and see where it is on the model. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <CheckerClient />
    </ToolPage>
  );
}
