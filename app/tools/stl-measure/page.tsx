import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import MeasureClient from './MeasureClient';

const title = 'Free STL Measurement Tool: Measure 3D Models Online';
const description =
  'Measure distances, hole diameters and angles on STL, 3MF and OBJ models in your browser, then resize the model to match a real size. Free, no sign-up, nothing uploaded.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-measure` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-measure`,
    images: ['/images/tools/stl-measure.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file.' },
  { title: 'Click the points', text: 'Pick two points for a distance, or three for a hole or an angle. Clicks close to a corner snap to it.' },
  { title: 'Resize if you need to', text: 'Type the size that a measurement should be, and the whole model is scaled to match.' },
];

const QUESTIONS = [
  {
    question: 'How accurate is it?',
    answer:
      'The numbers come straight from the model, so they are as exact as the points you click. Zoom in before you click for the best result.',
  },
  {
    question: 'Why is a hole slightly smaller than I expect?',
    answer:
      'Round holes in an STL are made of short straight lines. Click on the corners between them for the true width. Printed holes also often come out a little smaller than the model.',
  },
  {
    question: 'Why are all the sizes wrong by the same amount?',
    answer:
      'The file was probably drawn in inches or centimetres. Change “File was drawn in”.',
  },
  {
    question: 'Can I resize only one side?',
    answer:
      'Not here. The whole model is scaled evenly, so its proportions stay the same.',
  },
  {
    question: 'Is my file uploaded anywhere?',
    answer:
      'No. It is measured in your own browser and stays on your device.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function StlMeasurePage() {
  return (
    <ToolPage
      slug="stl-measure"
      title="STL Measurement Tool"
      intro="Measure distances, holes and angles on a 3D model, and resize it to fit a real part. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <MeasureClient />
    </ToolPage>
  );
}
