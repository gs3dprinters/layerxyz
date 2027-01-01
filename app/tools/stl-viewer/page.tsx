import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import ViewerClient from './ViewerClient';

const title = 'Free Online STL Viewer: Open STL, 3MF and OBJ Files';
const description =
  'Open STL, 3MF and OBJ files in your browser. Turn and cut open the model, and check its size, volume and mesh. Free, no sign-up, and your file stays on your device.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-viewer` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-viewer`,
    images: ['/images/tools/stl-viewer.png'],
  },
};

const STEPS = [
  { title: 'Add your model', text: 'Choose an STL, 3MF or OBJ file from your computer or phone.' },
  { title: 'Look around', text: 'Drag to turn it, or pick a side. Scroll or pinch to zoom, and use Cut open to see inside.' },
  { title: 'Check it before printing', text: 'Read its size and volume, and see whether the surface is closed.' },
];

const QUESTIONS = [
  {
    question: 'Is my file uploaded anywhere?',
    answer:
      'No. The model opens in your own browser and stays on your device. We only see it if you send it to us.',
  },
  {
    question: 'Does it work on a phone?',
    answer:
      'Yes, in current versions of Chrome, Safari and other browsers. Very large files open more easily on a computer.',
  },
  {
    question: 'Why is my model the wrong size?',
    answer:
      'STL files don’t say which unit they use. Most are in millimetres, but some programs save in inches or centimetres. Change “File was drawn in” until the size looks right.',
  },
  {
    question: 'What does “Has holes” mean?',
    answer:
      'The surface is not fully closed, so a slicer may leave out walls or fill the wrong areas. Most slicers can repair small holes.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function StlViewerPage() {
  return (
    <ToolPage
      slug="stl-viewer"
      title="Online STL Viewer"
      intro="Open a 3D model in your browser, check its size and look inside. Free, with nothing to install."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <ViewerClient />
    </ToolPage>
  );
}
