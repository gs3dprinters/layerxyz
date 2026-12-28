export type EngineeringExampleImage = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
  license: 'CC0 1.0 Public Domain';
  sourceUrl: string;
  usage: 'example-application';
};

/**
 * Public Domain (CC0) real-print photographs illustrating functional
 * engineering applications. No attribution is required under CC0 1.0;
 * source URLs are retained here purely for internal traceability.
 */
export const ENGINEERING_EXAMPLES: EngineeringExampleImage[] = [
  {
    id: 'cc0-planetary-gearbox',
    title: 'Miniature Planetary Gearbox',
    category: 'Gears & Mechanisms',
    description:
      'Assembled planetary gear train with threaded tie rods and knurled crank handle printed without tooling.',
    image: '/images/engineering-examples/planetary-gearbox.webp',
    alt: 'Assembled white 3D printed miniature planetary gearbox with threaded tie rods and hand crank',
    license: 'CC0 1.0 Public Domain',
    sourceUrl: 'https://makerworld.com/en/models/845122-miniature-planetary-gear#profileId-792097',
    usage: 'example-application',
  },
  {
    id: 'cc0-g-clamp',
    title: 'Quick-Adjust G-Clamp',
    category: 'Jigs & Fixtures',
    description:
      'Heavy-duty threaded clamp featuring a quick-release cam lever and modular dovetail mounting interface.',
    image: '/images/engineering-examples/quick-adjust-g-clamp.webp',
    alt: 'Charcoal and red 3D printed quick-adjust G-clamp with threaded screw on a wooden workbench',
    license: 'CC0 1.0 Public Domain',
    sourceUrl: 'https://makerworld.com/en/models/929941-quick-adjust-g-clamp-with-universal-mount#profileId-902795',
    usage: 'example-application',
  },
  {
    id: 'cc0-shelf-bracket',
    title: 'French Cleat Mounting Bracket',
    category: 'Brackets & Mounts',
    description:
      'Triangular structural wall bracket paired with a slotted cleat rail for fast, repeatable mounting.',
    image: '/images/engineering-examples/french-cleat-bracket.webp',
    alt: 'Matte black 3D printed triangular shelf bracket and slotted French cleat mount on a wooden table',
    license: 'CC0 1.0 Public Domain',
    sourceUrl: 'https://makerworld.com/en/models/873280-shelf-bracket-french-cleat-mount-multiple-sizes#profileId-939562',
    usage: 'example-application',
  },
  {
    id: 'cc0-m3-spacers',
    title: 'Precision M3 Spacer Set',
    category: 'Batch Hardware',
    description:
      'Graduated cylindrical standoffs from 2 mm to 30 mm demonstrating consistent multi-part batch production.',
    image: '/images/engineering-examples/precision-m3-spacers.webp',
    alt: 'Fifteen white 3D printed cylindrical M3 spacers arranged by height on a dark surface',
    license: 'CC0 1.0 Public Domain',
    sourceUrl: 'https://makerworld.com/en/models/2458758-m3-spacer-set-2-mm-to-30-mm-15-sizes#profileId-2699635',
    usage: 'example-application',
  },
];
