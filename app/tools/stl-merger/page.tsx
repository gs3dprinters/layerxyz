import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import MergerClient from './MergerClient';

const title = 'Free STL Merger: Combine STL Files into One Online';
const description =
  'Merge STL, 3MF and OBJ files into one STL in your browser. Put parts side by side or keep their positions, and turn, move or copy them first. Free, no sign-up, nothing uploaded.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/stl-merger` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/stl-merger`,
    images: ['/images/tools/stl-merger.png'],
  },
};

const STEPS = [
  { title: 'Add your files', text: 'Choose two or more STL, 3MF or OBJ files.' },
  { title: 'Arrange the parts', text: 'Line them up side by side, or keep each part where its file puts it. Turn, move or copy any of them.' },
  { title: 'Download one STL', text: 'Everything is saved in a single file, in millimetres.' },
];

const QUESTIONS = [
  {
    question: 'Does it fuse the parts into one solid?',
    answer:
      'No. It puts them in one file, and each part keeps its own surface. Most slicers print overlapping parts as one piece, so for printing the result is usually the same.',
  },
  {
    question: 'My model came in pieces. How do I put it back together?',
    answer:
      'Choose “As in the files”. Pieces exported from the same model usually carry their positions with them. If they don’t line up, move them by hand.',
  },
  {
    question: 'Can I separate the parts again later?',
    answer:
      'Yes, if they don’t touch. Most slicers have a “split to objects” option that does it.',
  },
  {
    question: 'Will it keep colours?',
    answer:
      'No. STL files can’t hold colours or print settings. To print each part in its own colour, load the separate files into your slicer.',
  },
  {
    question: 'Are my files uploaded anywhere?',
    answer:
      'No. They are merged in your own browser and stay on your device.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function StlMergerPage() {
  return (
    <ToolPage
      slug="stl-merger"
      title="STL Merger"
      intro="Combine several 3D files into one STL, side by side or fitted together. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <MergerClient />
    </ToolPage>
  );
}
