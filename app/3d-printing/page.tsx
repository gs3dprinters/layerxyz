import type { Metadata } from 'next';
import ThreeDPrintingClient from './ThreeDPrintingClient';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  ContentSection,
  ItemGrid,
  MoreServices,
  QuestionSection,
  StepList,
  TextLink,
} from '@/components/seo/ServicePage';
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd } from '@/lib/seo';

const PATH = '/3d-printing';
const description =
  '3D printing in Coimbatore from ₹5 per gram in PLA, PLA+ and PETG, and ₹7 in ABS. Send an STL, STEP, 3MF or OBJ file on WhatsApp. One piece or a batch, delivered across India.';

export const metadata: Metadata = pageMetadata({
  title: '3D Printing Services in Coimbatore from ₹5 per Gram',
  description,
  path: PATH,
  image: '/images/og/3d-printing.png',
});

const QUESTIONS = [
  {
    question: 'How much does 3D printing cost in Coimbatore?',
    answer:
      'With us, printing starts at ₹5 per gram for PLA, PLA+ and PETG, and ₹7 per gram for ABS. A part that weighs 50 grams starts at ₹250 in PLA. Finishing, design work and delivery are extra. We confirm the price after checking your file.',
  },
  {
    question: 'Which material should I choose?',
    answer:
      'PLA suits models, statues and display pieces. PLA+ is tougher, for parts that get handled. PETG copes better with heat and moisture, so it suits brackets and covers. ABS handles the most heat of the four. Tell us what the part does and we can suggest one.',
  },
  {
    question: 'How big can you print?',
    answer:
      'Up to 256 × 256 × 256 mm in one piece. We print larger models in sections and join them.',
  },
  {
    question: 'I don’t have a 3D file. Can you still help?',
    answer:
      'Yes. Send a sketch with sizes, photos or a sample of the part. We can model it in CAD first, and we quote for that separately.',
  },
  {
    question: 'Is there a minimum order?',
    answer: 'No. You can order a single printed part. We also print small and medium batches.',
  },
  {
    question: 'How long does it take?',
    answer:
      'It depends on the size of the part, how many you need and what is already printing. We give you a date after we have seen the file.',
  },
  {
    question: 'Do you deliver outside Coimbatore?',
    answer:
      'Yes, across Tamil Nadu and the rest of India, with tracking sent on WhatsApp. Delivery is charged by weight, size and destination.',
  },
];

export default function ThreeDPrintingPage() {
  return (
    <ThreeDPrintingClient>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Home', path: '' },
            { name: '3D printing in Coimbatore', path: PATH },
          ]),
          serviceJsonLd({
            name: '3D printing service in Coimbatore',
            description,
            path: PATH,
            areas: ['Coimbatore', 'Tamil Nadu', 'India'],
          }),
          faqJsonLd(QUESTIONS),
        ]}
      />
      <ContentSection title="What we print in Coimbatore">
        <ItemGrid
          items={[
            {
              title: 'Parts for workshops and factories',
              text: (
                <>
                  Covers, brackets, spacers, jigs and replacement parts, without paying for a mould first. For regular
                  batches, see <TextLink href="/manufacturing">bulk 3D printing</TextLink>.
                </>
              ),
            },
            {
              title: 'Prototypes for new products',
              text: (
                <>
                  Hold the part, check the fit, change it and print it again. We can also{' '}
                  <TextLink href="/industrial-design">design it in CAD</TextLink> with you.
                </>
              ),
            },
            {
              title: 'Student and hobby projects',
              text: (
                <>
                  Send the file and we print it, even if it is one small piece. Check it first with our{' '}
                  <TextLink href="/tools/printability-checker">free printability checker</TextLink>.
                </>
              ),
            },
            {
              title: 'Statues, idols and gifts',
              text: (
                <>
                  Portraits made from your photos, deity idols and name gifts. See{' '}
                  <TextLink href="/custom-statues">custom statues</TextLink> and{' '}
                  <TextLink href="/shop">the shop</TextLink>.
                </>
              ),
            },
          ]}
        />
      </ContentSection>
      <ContentSection title="How an order works">
        <StepList
          steps={[
            {
              title: 'Send your file or idea',
              text: 'Share an STL, STEP, 3MF or OBJ file on WhatsApp, or a sketch or photo if you don’t have one.',
            },
            {
              title: 'Get a price and a date',
              text: (
                <>
                  We check the model and tell you what it costs and when it will be ready. For an estimate now, use the{' '}
                  <TextLink href="/instant-quote">instant price page</TextLink>.
                </>
              ),
            },
            {
              title: 'Pay half and we print',
              text: 'Work starts after you confirm the design and pay a 50% advance.',
            },
            {
              title: 'Pay the rest and we send it',
              text: 'You pay the other 50% at dispatch and get the tracking details on WhatsApp.',
            },
          ]}
        />
      </ContentSection>
      <QuestionSection questions={QUESTIONS} />
      <MoreServices current={PATH} />
    </ThreeDPrintingClient>
  );
}
