export type EngineeringExampleImage = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
  creator: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  usage: 'example-application';
};

/**
 * Open-license Wikimedia Commons reference photographs illustrating common
 * 3D-printed engineering applications (NOT Layer XYZ completed client prints).
 * Full creator attribution and license details are kept for compliance.
 */
export const ENGINEERING_EXAMPLES: EngineeringExampleImage[] = [
  {
    id: 'eng-triple-gear',
    title: 'Interlocking Gear Mechanism',
    category: 'Mechanical Gears',
    description:
      'Complex helical tooth profiles and multi-part interlocking geometries printed without traditional tooling.',
    image: '/images/engineering-examples/interlocking-triple-gear.webp',
    alt: '3D printed white interlocking helical triple gear mechanism (reference example)',
    creator: 'Saul Schleimer and Henry Segerman',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Triple_Gear.jpg',
    usage: 'example-application',
  },
  {
    id: 'eng-flanged-nozzle',
    title: 'Flanged Duct & Nozzle Housing',
    category: 'Housings & Ducts',
    description:
      'Mounting-flange cylinders, vents, and custom duct adapters produced for fit-checking and functional assemblies.',
    image: '/images/engineering-examples/flanged-nozzle-housing.webp',
    alt: '3D printed black flanged nozzle duct housing resting on a filament spool (reference example)',
    creator: 'Svitlana Lozova',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:3D_printed_snow_machine_nozzle.jpg',
    usage: 'example-application',
  },
  {
    id: 'eng-speaker-enclosure',
    title: 'Custom Electronics Enclosure',
    category: 'Product Enclosures',
    description:
      'Faceted housings and bespoke casings designed to wrap speakers, sensors, PCBs, and handheld devices.',
    image: '/images/engineering-examples/faceted-speaker-enclosure.webp',
    alt: '3D printed faceted blue speaker enclosure on a wooden desk (reference example)',
    creator: 'Leuchtender Hund',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mg_4327-20171101-3d-lautsprecher.jpg',
    usage: 'example-application',
  },
  {
    id: 'eng-post-processing',
    title: 'Finishing & Surface Preparation',
    category: 'Post-Processing',
    description:
      'Rotary sanding and manual cleanup of functional FDM parts prior to priming, painting, or assembly.',
    image: '/images/engineering-examples/part-finishing-process.webp',
    alt: 'Rotary sanding and surface finishing on a black 3D printed part (reference example)',
    creator: 'Tanman21',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:3D_Print_Sanding.jpg',
    usage: 'example-application',
  },
];
