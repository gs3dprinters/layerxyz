import type { Metadata } from 'next';
import { ToolPage } from '@/components/tools/ToolPage';
import { STUDIO_INFO } from '@/lib/config';
import ConverterClient from './ConverterClient';

const title = 'Free 3MF to STL Converter: Convert 3D Files Online';
const description =
  'Convert 3MF files to STL in your browser, including Bambu Studio and OrcaSlicer projects. Save each object separately if you want. Free, no sign-up, and nothing is uploaded.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${STUDIO_INFO.siteUrl}/tools/3mf-to-stl` },
  openGraph: {
    title,
    description,
    url: `${STUDIO_INFO.siteUrl}/tools/3mf-to-stl`,
    images: ['/images/tools/3mf-to-stl.png'],
  },
};

const STEPS = [
  { title: 'Add your files', text: 'Choose one or more 3MF files. OBJ files work too.' },
  { title: 'Pick how to save them', text: 'Keep the objects together in one STL, or save each object as its own file.' },
  { title: 'Download', text: 'You get an STL, or a ZIP when there are several.' },
];

const QUESTIONS = [
  {
    question: 'Are my files uploaded anywhere?',
    answer:
      'No. They are converted by your own browser and stay on your device. We only see them if you send them to us.',
  },
  {
    question: 'Does it work with Bambu Studio and OrcaSlicer projects?',
    answer:
      'Yes, if the project has the model in it. Object names are kept when you save each object separately. A file that was exported after slicing may hold only printer instructions, and those can’t be converted.',
  },
  {
    question: 'Will I lose anything?',
    answer:
      'The shape and size stay the same. STL files can’t hold colours, painted areas, supports or print settings, so keep your 3MF if you need them.',
  },
  {
    question: 'What unit is the STL in?',
    answer:
      'Millimetres, which is what slicers expect. A 3MF says its own unit, so the size is converted correctly.',
  },
  {
    question: 'Can you print it for me?',
    answer:
      'Yes. We are a 3D printing studio in Coimbatore, India. Choose “See the price to have us print it” for an estimate.',
  },
];

export default function ThreeMfToStlPage() {
  return (
    <ToolPage
      slug="3mf-to-stl"
      title="3MF to STL Converter"
      intro="Turn 3MF files into STL files you can open anywhere, one or many at a time. Free, with no sign-up."
      description={description}
      steps={STEPS}
      questions={QUESTIONS}
    >
      <ConverterClient />
    </ToolPage>
  );
}
