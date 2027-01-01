import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import HollowerClient from './HollowerClient';

const title = 'Free STL Hollower: Hollow a Model and Add Drain Holes';
const description =
  'Hollow STL, 3MF and OBJ models online. Set the wall thickness, add drain holes for resin and look inside before you download. Free, no sign-up, and your file stays on your device.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-hollower` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-hollower`,
    images: ['/images/tools/stl-hollower.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file that stands upright on its base.' },
  { title: 'Set the wall and holes', text: 'Start with a 2 mm wall and two 4 mm holes. Use a thicker wall for large models.' },
  { title: 'Look inside and download', text: 'Slide through the model to check the wall, then download it as one STL.' },
];

const QUESTIONS = [
  {
    question: 'Is my file uploaded anywhere?',
    answer: 'No. The model is hollowed by your own browser and stays on your device. We only see it if you send it to us.',
  },
  {
    question: 'Do I need to hollow a model for a filament printer?',
    answer:
      'Usually not. Your slicer already fills the inside only partly, which is the infill setting. Hollowing helps most with resin printing, where a solid model uses a lot of resin.',
  },
  {
    question: 'How thick should the wall be?',
    answer:
      'For resin, 2 to 3 mm suits most models. Go thicker for large or heavy pieces. Parts of the model thinner than two walls stay solid.',
  },
  {
    question: 'Why does a resin print need drain holes?',
    answer:
      'Without them, liquid resin stays trapped inside. It can leak or crack the print later. Drain, wash and cure the inside before you plug the holes, and wear gloves when you handle liquid resin.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India, and print in PLA, PETG and ABS. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function StlHollowerPage() {
  return (
    <ToolPage
      slug="stl-hollower"
      title="STL Hollower"
      intro="Turn a solid model into a hollow one with an even wall, and add drain holes for resin printing. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <HollowerClient />
    </ToolPage>
  );
}
