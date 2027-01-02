import type { Metadata } from 'next';
import Image from 'next/image';
import { ContentSection, ItemGrid, ServicePage, StepList, TextLink } from '@/components/seo/ServicePage';
import { pageMetadata, serviceJsonLd } from '@/lib/seo';

const PATH = '/industrial-design';
const description =
  'Industrial design and CAD modelling in Coimbatore. We turn sketches, samples and broken parts into 3D models, prototypes and printed parts for businesses, startups and workshops.';

export const metadata: Metadata = pageMetadata({
  title: 'Industrial Design and CAD Services in Coimbatore',
  description,
  path: PATH,
  image: '/images/og/industrial-design.png',
});

const QUESTIONS = [
  {
    question: 'What is the difference between industrial design and CAD modelling?',
    answer:
      'Industrial design decides what a product should be: its shape, how it is held and used, and how it is made. CAD modelling draws that decision as an exact 3D model that can be printed or manufactured. Most of our projects need some of both.',
  },
  {
    question: 'I only have an idea or a rough sketch. Is that enough?',
    answer:
      'Yes. Tell us what the product has to do, its rough size and what it must fit. A hand sketch and a few photos are enough to start the conversation.',
  },
  {
    question: 'Can you copy a broken or discontinued part?',
    answer:
      'Yes. We measure the sample, redraw it in CAD and print it. Send both halves if it is broken, and tell us what it connects to.',
  },
  {
    question: 'How much does design work cost?',
    answer:
      'It depends on how complex the part is, so we quote for design after seeing what you have. Printing is charged separately, by weight, from ₹5 per gram.',
  },
  {
    question: 'Are 3D printed parts strong enough for real use?',
    answer:
      'Often, for covers, brackets, holders, jigs and light mechanical parts. Parts that carry heavy loads, run very hot or protect people usually need metal or a moulded engineering plastic. Tell us how the part is used so that we can say if printing is the wrong choice.',
  },
  {
    question: 'Can you make more than one?',
    answer:
      'Yes. After you approve the prototype, we can print small and medium batches from the same model without a mould.',
  },
];

const PHOTOS = [
  {
    src: '/images/studio/industrial-vent-component.webp',
    alt: 'Round black vent cover with slots, 3D printed by LAYER XYZ in Coimbatore',
    caption: 'Vent cover',
  },
  {
    src: '/images/studio/prolet-custom-cap.webp',
    alt: 'Round cap with the name Prolet in black, 3D printed by LAYER XYZ in Coimbatore',
    caption: 'Cap with a printed brand name',
  },
];

export default function IndustrialDesignPage() {
  return (
    <ServicePage
      path={PATH}
      name="Industrial design"
      title="Industrial design and CAD in Coimbatore"
      intro="Bring us a sketch, a sample or a part that keeps breaking. We design it in CAD, print a prototype for you to test, and then print the finished parts."
      whatsAppMessage="Hi LAYER XYZ, I need help designing a product or part. Here is what it should do: "
      questions={QUESTIONS}
      structuredData={[
        serviceJsonLd({
          name: 'Industrial design and CAD modelling',
          description,
          path: PATH,
          areas: ['Coimbatore', 'Tamil Nadu', 'India'],
        }),
      ]}
    >
      <ContentSection title="What we can help with">
        <ItemGrid
          items={[
            {
              title: 'Product design',
              text: 'Work out the shape, size and parts of a new product with startups, brands and makers, from the first idea to something you can hold.',
            },
            {
              title: 'CAD modelling',
              text: 'Turn sketches, drawings or measurements into an exact 3D model that is ready to print.',
            },
            {
              title: 'Reverse engineering',
              text: 'Measure a worn, broken or discontinued part and draw it again, so you can replace it.',
            },
            {
              title: 'Prototypes',
              text: (
                <>
                  Test the fit, the grip and the moving parts before you pay for tooling. Prototypes are printed with our{' '}
                  <TextLink href="/3d-printing">3D printing service</TextLink>.
                </>
              ),
            },
            {
              title: 'Jigs, fixtures and holders',
              text: 'Simple printed aids that hold a part in place or keep a job consistent on the shop floor.',
            },
            {
              title: 'Small batches',
              text: (
                <>
                  Print the approved design in quantity. See{' '}
                  <TextLink href="/manufacturing">bulk manufacturing</TextLink> for larger orders.
                </>
              ),
            },
          ]}
        />
      </ContentSection>
      <ContentSection title="Printed in our studio">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-3xl">
          {PHOTOS.map((photo) => (
            <figure key={photo.src}>
              <div className="relative aspect-square rounded-3xl overflow-hidden border border-[#E8DCCB]">
                <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 50vw, 370px" className="object-cover" />
              </div>
              <figcaption className="mt-2 text-sm text-[#5A564E]">{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </ContentSection>
      <ContentSection title="From idea to finished part">
        <StepList
          steps={[
            {
              title: 'Tell us what it has to do',
              text: 'Where it is used, what it connects to, how much it carries, and how hot or wet it gets.',
            },
            {
              title: 'We model it',
              text: 'You see the 3D design and can ask for changes before anything is printed.',
            },
            { title: 'Test a prototype', text: 'Check it in place. If something is off, we change the model and print it again.' },
            {
              title: 'Print the final parts',
              text: 'We help you choose between PLA+, PETG and ABS for the job, and print as many as you need.',
            },
          ]}
        />
      </ContentSection>
      <ContentSection title="What to send us">
        <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#5A564E] leading-relaxed max-w-3xl">
          <li>A sketch with the main sizes in millimetres</li>
          <li>Clear photos from the front, side and top, with a ruler in the picture</li>
          <li>The old part, or the part it has to fit, if you have it</li>
          <li>
            Any 3D file you already have. If it is an STL, our free{' '}
            <TextLink href="/tools/stl-to-step">STL to STEP converter</TextLink> and{' '}
            <TextLink href="/tools/stl-measure">measurement tool</TextLink> may help.
          </li>
          <li>How many you need and when</li>
        </ul>
      </ContentSection>
    </ServicePage>
  );
}
