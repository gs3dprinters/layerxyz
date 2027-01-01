import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import StepClient from './StepClient';

const title = 'Free STL to STEP Converter: Mesh to CAD Solid Online';
const description =
  'Convert STL, 3MF and OBJ files to STEP in your browser. Flat sides become single clean faces, ready for CAD. Free, no sign-up, and nothing is uploaded.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-to-step` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-to-step`,
    images: ['/images/tools/stl-to-step.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file.' },
  { title: 'Choose the detail', text: 'Medium suits most parts. Fewer faces open faster in CAD.' },
  { title: 'Convert and download', text: 'You get a STEP file in millimetres.' },
];

const QUESTIONS = [
  {
    question: 'Will I get the original CAD model back?',
    answer:
      'No. An STL holds only triangles, so the sketches, dimensions and true curves are gone. You get a solid with the same shape that you can cut, join and add to.',
  },
  {
    question: 'Why are round parts made of flat strips?',
    answer:
      'The STL stores curves that way, and it doesn’t say which triangles were once a cylinder. To get a true hole, cut a new one over it in your CAD program.',
  },
  {
    question: 'Which programs can open it?',
    answer:
      'It is written as a standard AP214 STEP file, which Fusion, SolidWorks, FreeCAD, Onshape and most other CAD programs read.',
  },
  {
    question: 'My file is very detailed. Will it work?',
    answer:
      'Detailed models are simplified to the number of faces you choose, and the tool tells you how far the surface moved. Statues and scans rarely make useful STEP files.',
  },
  {
    question: 'Is my file uploaded anywhere?',
    answer:
      'No. It is converted in your own browser and stays on your device.',
  },
  {
    question: 'Can you redraw it as proper CAD?',
    answer:
      'Yes. We can model the part again with real dimensions. Send it to us on WhatsApp for a quote.',
  },
];

export default function StlToStepPage() {
  return (
    <ToolPage
      slug="stl-to-step"
      title="STL to STEP Converter"
      intro="Turn a mesh into a STEP solid that CAD programs can open. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <StepClient />
    </ToolPage>
  );
}
