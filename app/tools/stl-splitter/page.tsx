import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import SplitterClient from './SplitterClient';

const title = 'Free STL Splitter Online: Cut Models to Fit Your Printer';
const description =
  'Split large STL, 3MF and OBJ files into parts that fit your 3D printer. Adds matching peg holes and closes every cut. Free, no sign-up, and your file stays on your device.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-splitter` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-splitter`,
    images: ['/images/tools/stl-splitter.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file and set the size you want to print it at.' },
  { title: 'Pick your printer', text: 'The cuts are placed for you so that every part fits. Move, add or remove cuts as you like.' },
  { title: 'Split and download', text: 'You get one STL for each part, a file of loose pegs, and a list of part sizes.' },
];

const QUESTIONS = [
  {
    question: 'Is my file uploaded anywhere?',
    answer: 'No. The model is cut by your own browser and stays on your device. We only see it if you send it to us.',
  },
  {
    question: 'How do I join the parts?',
    answer:
      'Push a printed peg into each pair of holes, then glue the flat faces. Super glue works for PLA. Print one peg and try it first, because printers vary. If it is tight, scale the pegs to 98% in your slicer.',
  },
  {
    question: 'Will the parts be watertight?',
    answer:
      'Yes, if your model is. Every cut face is closed. If your model already has holes in its surface, the tool warns you, and you should check the parts in your slicer.',
  },
  {
    question: 'Where should I cut a statue?',
    answer:
      'Hide the seam where the shape already changes, such as a waist, collar or the top of the base. Avoid cutting through a face or hands.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. After splitting, choose “See the price to have us print it” for an estimate.',
  },
];

export default function StlSplitterPage() {
  return (
    <ToolPage
      slug="stl-splitter"
      title="STL Splitter"
      intro="Cut a large model into parts that fit your 3D printer, with pegs to line them up again. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <SplitterClient />
    </ToolPage>
  );
}
