import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import CompressorClient from './CompressorClient';

const title = 'Free STL File Compressor: Make STL Files Smaller';
const description =
  'Reduce STL file size online by removing triangles you won’t miss. See how far the surface moved before you download. Free, no sign-up, and your file stays on your device.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-compressor` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-compressor`,
    images: ['/images/tools/stl-compressor.png'],
  },
};

const STEPS = [
  { title: 'Add your STL', text: 'You see its file size and how many triangles it has.' },
  { title: 'Choose how much to keep', text: 'Half the triangles gives about half the file size. Many detailed models can go lower.' },
  { title: 'Compare and download', text: 'Switch between the two versions, check how far the surface moved, then download.' },
];

const QUESTIONS = [
  {
    question: 'Is my file uploaded anywhere?',
    answer:
      'No. It is compressed by your own browser and stays on your device. We only see it if you send it to us.',
  },
  {
    question: 'Will my print look different?',
    answer:
      'Often not. For scale, a common layer height is 0.2 mm, so a surface change well below that is hard to see. The tool warns you when the change is larger.',
  },
  {
    question: 'Do I need to unzip the result?',
    answer:
      'No. It is a normal STL file that opens in any slicer. It is smaller because it has fewer triangles.',
  },
  {
    question: 'Will it fix holes in my model?',
    answer:
      'No. A closed model stays closed, but holes that are already there stay too. Repair those in your slicer.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function StlCompressorPage() {
  return (
    <ToolPage
      slug="stl-compressor"
      title="STL File Compressor"
      intro="Make an STL file smaller while keeping its shape, and see exactly what changed. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <CompressorClient />
    </ToolPage>
  );
}
