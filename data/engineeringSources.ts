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
  platform: 'MakerWorld';
  usage: 'example-application';
};

/**
 * Commercial-safe Creative Commons (CC BY / CC BY-SA) real-print reference
 * photographs sourced from public MakerWorld model pages (no STL/3MF files
 * downloaded; NOT presented as Layer XYZ completed client orders).
 */
export const ENGINEERING_EXAMPLES: EngineeringExampleImage[] = [
  {
    id: 'mw-geared-hinge',
    title: 'Print-in-Place Geared Hinges',
    category: 'Mechanisms & Hinges',
    description:
      'Herringbone geared hinges with countersunk mounting holes printed as single articulated assemblies.',
    image: '/images/engineering-examples/geared-hinge-assortment.webp',
    alt: 'Three dark grey 3D printed print-in-place geared hinges with countersunk holes on a wooden bench (MakerWorld reference)',
    creator: 'Adam L',
    license: 'CC BY-SA',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://makerworld.com/en/models/826588-mini-hinge-gear-assortment-pip-countersunk-holes#profileId-770327',
    platform: 'MakerWorld',
    usage: 'example-application',
  },
  {
    id: 'mw-ribbed-bracket',
    title: '90° Reinforced Structural Bracket',
    category: 'Brackets & Mounts',
    description:
      'M4 load-bearing L-bracket featuring a central triangular reinforcing rib and countersunk bolt holes.',
    image: '/images/engineering-examples/reinforced-90-bracket.webp',
    alt: 'Dark grey 3D printed 90-degree L-bracket with central reinforcing rib and M4 mounting holes (MakerWorld reference)',
    creator: 'MMC3D',
    license: 'CC BY-SA',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://makerworld.com/en/models/564838-90-degree-bracket-with-reinforcing-rib-40mm-m4#profileId-484412',
    platform: 'MakerWorld',
    usage: 'example-application',
  },
  {
    id: 'mw-mechanical-vise',
    title: 'Geared Mechanical Bench Vise',
    category: 'Jigs & Fixtures',
    description:
      'Dual-leadscrew geared vise with replaceable jaws demonstrating threaded functional FDM prints.',
    image: '/images/engineering-examples/mechanical-vise.webp',
    alt: 'Orange and light-grey 3D printed dual-leadscrew geared mechanical vise with custom jaws (MakerWorld reference)',
    creator: 'RFSworks',
    license: 'CC BY',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: 'https://makerworld.com/en/models/1009004-fully-printable-mechanical-vise-with-custom-jaws#profileId-988174',
    platform: 'MakerWorld',
    usage: 'example-application',
  },
  {
    id: 'mw-cycloidal-actuator',
    title: '15:1 Cycloidal Gear Actuator',
    category: 'Robotics & Actuators',
    description:
      'Compact cycloidal gearbox housings assembled with fasteners, bearings, and motor wiring for robotics.',
    image: '/images/engineering-examples/cycloidal-gear-actuator.webp',
    alt: 'Two white 3D printed 15:1 cycloidal gear actuators with fasteners and motor wiring (MakerWorld reference)',
    creator: '-T.K.-',
    license: 'CC BY',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: 'https://makerworld.com/en/models/1220823-6512-cycloidal-gear-actuator#profileId-1364993',
    platform: 'MakerWorld',
    usage: 'example-application',
  },
];
