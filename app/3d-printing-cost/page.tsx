import type { Metadata } from 'next';
import { ContentSection, ItemGrid, ServicePage, TextLink } from '@/components/seo/ServicePage';
import { INSTANT_QUOTE, STUDIO_INFO } from '@/lib/config';
import { formatRate, type MaterialName } from '@/lib/print-price';
import { pageMetadata } from '@/lib/seo';
import { formatPrice } from '@/lib/utils';

const PATH = '/3d-printing-cost';

export const metadata: Metadata = pageMetadata({
  title: '3D Printing Cost in India: Price per Gram with Examples',
  description:
    'What 3D printing costs in India, with our rates: ₹5 per gram for PLA and PETG, ₹7 for ABS. See prices from 20 g to 1 kg, what changes the total, and how to pay less.',
  path: PATH,
  image: '/images/og/3d-printing-cost.png',
});

const MATERIALS: { name: MaterialName; use: string }[] = [
  { name: 'PLA', use: 'Models, statues and display pieces' },
  { name: 'PLA+', use: 'Tougher parts that get handled' },
  { name: 'PETG', use: 'Brackets, covers and parts near moisture' },
  { name: 'ABS', use: 'Housings and working parts that get warm' },
];

const WEIGHTS = [20, 50, 100, 250, 500, 1000];

const priceFor = (grams: number, material: MaterialName) =>
  formatPrice(grams * INSTANT_QUOTE.materials[material].ratePerGram);

const QUESTIONS = [
  {
    question: 'What is the 3D printing price per gram in India?',
    answer:
      'It differs between studios, materials and printing methods. Ours starts at ₹5 per gram for PLA, PLA+ and PETG, and ₹7 per gram for ABS.',
  },
  {
    question: 'How do I find out what my model will weigh?',
    answer:
      'Add your STL, 3MF or OBJ file to our instant price page. It estimates the weight with supports and shows the price for each material. A slicer such as Bambu Studio also shows the weight after slicing.',
  },
  {
    question: 'Are supports included in the weight?',
    answer:
      'Yes. Supports use filament too, so they are part of the printed weight. Turning or splitting a model can reduce them.',
  },
  {
    question: 'Is it cheaper to order more pieces?',
    answer: 'It can be. Quantity is one of the things we look at, so ask for a batch price and tell us how many you need.',
  },
  {
    question: 'How do I pay?',
    answer: 'Half before we start and half when the order is dispatched. Delivery is added to that.',
  },
];

const cell = 'py-3 pr-4 sm:pr-6 text-left align-top';

export default function PrintingCostPage() {
  return (
    <ServicePage
      path={PATH}
      name="3D printing cost"
      title="What does 3D printing cost in India?"
      intro="Most prints are charged by weight. With us, that starts at ₹5 per gram for PLA and PETG and ₹7 for ABS. Here is what that comes to at different weights."
      whatsAppMessage="Hi LAYER XYZ, I'd like to know what this 3D print would cost: "
      questions={QUESTIONS}
    >
      <ContentSection title="Our rates per gram">
        <div className="overflow-x-auto">
          <table className="w-full max-w-3xl text-[15px]">
            <thead>
              <tr className="border-b border-[#242321]">
                <th scope="col" className={`${cell} font-semibold`}>Material</th>
                <th scope="col" className={`${cell} font-semibold`}>From, per gram</th>
                <th scope="col" className={`${cell} font-semibold`}>Good for</th>
              </tr>
            </thead>
            <tbody>
              {MATERIALS.map(({ name, use }) => (
                <tr key={name} className="border-b border-[#E8DCCB]">
                  <th scope="row" className={`${cell} font-medium`}>{name}</th>
                  <td className={`${cell} tabular-nums`}>{formatRate(name)}</td>
                  <td className={`${cell} text-[#5A564E]`}>{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ContentSection>
      <ContentSection title="Price by weight">
        <div className="overflow-x-auto">
          <table className="w-full max-w-3xl text-[15px] tabular-nums">
            <thead>
              <tr className="border-b border-[#242321]">
                <th scope="col" className={`${cell} font-semibold`}>Printed weight</th>
                <th scope="col" className={`${cell} font-semibold`}>PLA, PLA+ or PETG</th>
                <th scope="col" className={`${cell} font-semibold`}>ABS</th>
              </tr>
            </thead>
            <tbody>
              {WEIGHTS.map((grams) => (
                <tr key={grams} className="border-b border-[#E8DCCB]">
                  <th scope="row" className={`${cell} font-medium`}>{grams === 1000 ? '1 kg' : `${grams} g`}</th>
                  <td className={cell}>{priceFor(grams, 'PLA')}</td>
                  <td className={cell}>{priceFor(grams, 'ABS')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-[15px] text-[#5A564E] leading-relaxed">
          These are starting prices for printing only. {STUDIO_INFO.manufacturingPricing.disclaimer} For your own file, use
          the <TextLink href="/instant-quote">instant price page</TextLink>.
        </p>
      </ContentSection>
      <ContentSection title="What changes the price">
        <ItemGrid
          items={[
            {
              title: 'Size',
              text: 'Size matters most. If you double the height, width and depth, the volume becomes eight times larger, so the weight rises quickly.',
            },
            {
              title: 'Infill',
              text: 'The inside is rarely solid. About 15% infill is enough for display pieces, while parts that carry a load may need 50%.',
            },
            {
              title: 'Supports',
              text: 'Parts that hang in the air need supports, which use filament and take time to remove.',
            },
            {
              title: 'Material',
              text: 'ABS costs more per gram than PLA or PETG. Use it when the part has to handle heat.',
            },
            {
              title: 'Finishing',
              text: 'Sanding, priming and painting are hand work, so they are quoted separately.',
            },
            {
              title: 'Design work',
              text: (
                <>
                  If you don’t have a 3D file, add the cost of <TextLink href="/industrial-design">CAD design</TextLink>.
                </>
              ),
            },
          ]}
        />
      </ContentSection>
      <ContentSection title="How to pay less">
        <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#5A564E] leading-relaxed max-w-3xl">
          <li>Print it smaller if the size isn’t critical. At 80% size, a model has about half the volume.</li>
          <li>Ask for lower infill on pieces that are only for display.</li>
          <li>
            Find the areas that need supports with the{' '}
            <TextLink href="/tools/printability-checker">printability checker</TextLink>, then turn the model or{' '}
            <TextLink href="/tools/stl-splitter">split it</TextLink>.
          </li>
          <li>Choose PLA unless the part needs to handle heat, sun or moisture.</li>
        </ul>
      </ContentSection>
      <ContentSection title="Custom statue prices">
        <p className="mb-4 max-w-3xl text-[15px] text-[#5A564E] leading-relaxed">
          Statues made from photos have a set starting price, because most of the work is sculpting the likeness. It
          includes the 3D sculpting, a digital preview, printing, clean-up and a base.
        </p>
        <ul className="max-w-3xl divide-y divide-[#E8DCCB] border-y border-[#E8DCCB] text-[15px]">
          {STUDIO_INFO.standardStatuePricing.map((size) => (
            <li key={size.height} className="flex justify-between gap-4 py-3">
              <span>
                {size.height} ({size.heightMm.replace('~', 'about ')})
              </span>
              <span className="font-medium tabular-nums">From {formatPrice(size.price)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px]">
          <TextLink href="/custom-statues">See custom statues</TextLink>
        </p>
      </ContentSection>
    </ServicePage>
  );
}
