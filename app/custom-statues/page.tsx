import type { Metadata } from 'next';
import CustomStatuesClient from './CustomStatuesClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { MoreServices, QuestionSection } from '@/components/seo/ServicePage';
import { STUDIO_INFO } from '@/lib/config';
import { STATUE_PHOTO_RETENTION_DAYS } from '@/lib/statue-photos';
import { formatPrice } from '@/lib/utils';
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd } from '@/lib/seo';

const description =
  'Custom 3D printed statues made from your photos in Coimbatore. Portraits, couples, families and God idols from ₹5,499 for 10 inches. Preview before printing, delivered across India.';

export const metadata: Metadata = pageMetadata({
  title: 'Custom 3D Printed Statues from Your Photos',
  description,
  path: '/custom-statues',
  image: '/images/og/custom-statues.png',
});

const sizes = STUDIO_INFO.standardStatuePricing;

const QUESTIONS = [
  {
    question: 'How much does a custom 3D printed statue cost?',
    answer: `Prices start at ${sizes
      .map(({ height, price }) => `${formatPrice(price)} for ${height.toLowerCase()}`)
      .join(', ')}. That includes sculpting from your photos, a digital preview, printing, clean-up and a base. Delivery is extra.`,
  },
  {
    question: 'Which photos do you need?',
    answer:
      'Clear, well-lit photos of the face from the front and both sides, plus one of the full body if you want a full statue. Old or single photos can work too. Send what you have and we will tell you.',
  },
  {
    question: 'Will I see the statue before it is printed?',
    answer: 'Yes. We send a digital preview and print only after you confirm it.',
  },
  {
    question: 'Can you make a couple, family or God idol statue?',
    answer: 'Yes. We make single portraits, couples, families and deity idols, in standard or custom sizes.',
  },
  {
    question: 'What is the statue made of?',
    answer: 'PLA or PLA+, which holds fine detail. Keep it indoors and away from strong heat.',
  },
  {
    question: 'What happens to my photos?',
    answer: `Photos uploaded on this page are deleted automatically after ${STATUE_PHOTO_RETENTION_DAYS} days.`,
  },
];

export default function CustomStatuesPage() {
  return (
    <CustomStatuesClient>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Home', path: '' },
            { name: 'Custom statues', path: '/custom-statues' },
          ]),
          serviceJsonLd({
            name: 'Custom 3D printed statues from photos',
            description,
            path: '/custom-statues',
            areas: ['Coimbatore', 'Tamil Nadu', 'India'],
          }),
          faqJsonLd(QUESTIONS),
        ]}
      />
      <QuestionSection questions={QUESTIONS} />
      <MoreServices current="/custom-statues" />
    </CustomStatuesClient>
  );
}
