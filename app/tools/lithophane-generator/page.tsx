import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import LithophaneClient from './LithophaneClient';

const title = 'Free Lithophane Generator: Turn a Photo into an STL';
const description =
  'Make a flat, curved or round lamp lithophane from any photo and download the STL. See it lit up before you print. Free, no sign-up, and your photo stays on your device.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/lithophane-generator` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/lithophane-generator`,
    images: ['/images/tools/lithophane-generator.png'],
  },
};

const STEPS = [
  { title: 'Choose a photo', text: 'A JPG, PNG or WEBP with clear light and dark areas works best.' },
  { title: 'Pick the shape and size', text: 'Flat for a window, curved to stand on a shelf, or round for a lamp.' },
  { title: 'Adjust and download', text: 'Turn the light on in the preview, set the contrast, then download the STL.' },
];

const QUESTIONS = [
  {
    question: 'Which filament should I use?',
    answer:
      'Plain white PLA works best, because it lets light through evenly. Strong colours and dark filaments block too much light.',
  },
  {
    question: 'How should I print it?',
    answer:
      'Standing up, not lying down. Use 100% infill, thin layers of about 0.12 mm and a slow speed, with a brim so it stays upright.',
  },
  {
    question: 'What light should I use?',
    answer:
      'A cool LED. Don’t put a candle, flame or hot bulb near it, because PLA softens at about 60 °C and can burn.',
  },
  {
    question: 'Why does my print look too dark?',
    answer:
      'Make the thickest areas thinner, or raise the brightness. A stronger light also helps.',
  },
  {
    question: 'Is my photo uploaded anywhere?',
    answer:
      'No. It is turned into a model in your own browser and stays on your device. We only see it if you send it to us.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function LithophaneGeneratorPage() {
  return (
    <ToolPage
      slug="lithophane-generator"
      title="Lithophane Generator"
      intro="Turn a photo into a 3D print that shows the picture when light shines through. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <LithophaneClient />
    </ToolPage>
  );
}
