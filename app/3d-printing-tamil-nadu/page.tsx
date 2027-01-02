import type { Metadata } from 'next';
import { ContentSection, ItemGrid, ServicePage, StepList, TextLink } from '@/components/seo/ServicePage';
import { pageMetadata, serviceJsonLd } from '@/lib/seo';

const PATH = '/3d-printing-tamil-nadu';
const description =
  'Order 3D printing from anywhere in Tamil Nadu. Send your file on WhatsApp, get a price from ₹5 per gram, and have it printed in Coimbatore and delivered to you with tracking.';

export const metadata: Metadata = pageMetadata({
  title: '3D Printing in Tamil Nadu: Order Online, Delivered to You',
  description,
  path: PATH,
  image: '/images/og/3d-printing.png',
});

const QUESTIONS = [
  {
    question: 'Do you deliver to Chennai, Madurai, Tiruchirappalli and Salem?',
    answer:
      'Yes. We print in Coimbatore and deliver across Tamil Nadu and the rest of India, so Tiruppur, Erode, Tirunelveli, Vellore and smaller towns are covered too.',
  },
  {
    question: 'Does printing cost more if I live in another city?',
    answer:
      'No. The rate per gram is the same everywhere. Only the delivery charge changes, because it depends on weight, size and destination.',
  },
  {
    question: 'How are statues and delicate parts packed?',
    answer: 'In shock-absorbing foam inside a reinforced outer carton.',
  },
  {
    question: 'What if something arrives damaged?',
    answer:
      'Photograph the packaging and the item within 48 hours of delivery and send us the pictures. We will review them and prepare a replacement.',
  },
  {
    question: 'Can I message you in Tamil?',
    answer: 'Yes. Write to us on WhatsApp in Tamil or English.',
  },
];

export default function TamilNaduPage() {
  return (
    <ServicePage
      path={PATH}
      name="3D printing in Tamil Nadu"
      title="3D printing across Tamil Nadu"
      intro="We print in Coimbatore and deliver to every district. You don’t need to visit: send your file on WhatsApp, agree the price, and track the parcel to your door."
      whatsAppMessage="Hi LAYER XYZ, I'm in Tamil Nadu and would like a 3D printing price. My city is: "
      questions={QUESTIONS}
      structuredData={[
        serviceJsonLd({
          name: '3D printing service in Tamil Nadu',
          description,
          path: PATH,
          areas: ['Tamil Nadu'],
        }),
      ]}
    >
      <p lang="ta" className="mt-8 max-w-3xl text-base text-[#5A564E] leading-relaxed">
        தமிழ்நாடு முழுவதும் 3D பிரிண்டிங் சேவை. உங்கள் 3D கோப்பு அல்லது புகைப்படத்தை WhatsApp-ல் அனுப்புங்கள். விலையையும்
        தயாராகும் நாளையும் உங்களுக்குத் தெரிவிப்போம்.
      </p>
      <ContentSection title="How to order from your city">
        <StepList
          steps={[
            {
              title: 'Send what you have',
              text: 'An STL, STEP, 3MF or OBJ file is best. A sketch with sizes, a photo or a sample also works if the part still has to be designed.',
            },
            {
              title: 'Agree the price, date and delivery charge',
              text: (
                <>
                  PLA, PLA+ and PETG start at ₹5 per gram and ABS at ₹7. Our{' '}
                  <TextLink href="/3d-printing-cost">cost guide</TextLink> explains what changes the total.
                </>
              ),
            },
            {
              title: 'Pay 50% to start',
              text: 'We print and check the order in our Coimbatore studio. You pay the other 50% at dispatch.',
            },
            { title: 'Track the parcel', text: 'The tracking details come to you on WhatsApp.' },
          ]}
        />
      </ContentSection>
      <ContentSection title="What people can order">
        <ItemGrid
          items={[
            {
              title: 'Machine and workshop parts',
              text: (
                <>
                  Covers, brackets, jigs, spacers and spares, one at a time or in batches. If the old part is broken, we
                  can <TextLink href="/industrial-design">redraw it in CAD</TextLink>.
                </>
              ),
            },
            {
              title: 'Product prototypes',
              text: 'Check the size, fit and feel of a new product before you pay for tooling.',
            },
            {
              title: 'College and school projects',
              text: (
                <>
                  Project parts and models, printed from your file. The{' '}
                  <TextLink href="/tools">free tools</TextLink> help you check it and fix its size first.
                </>
              ),
            },
            {
              title: 'Statues and idols',
              text: (
                <>
                  <TextLink href="/custom-statues">Portrait statues from photos</TextLink>, couple statues and{' '}
                  <TextLink href="/categories/god-idols">God idols</TextLink> for homes and gifts.
                </>
              ),
            },
          ]}
        />
      </ContentSection>
    </ServicePage>
  );
}
