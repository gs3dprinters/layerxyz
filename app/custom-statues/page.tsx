import type { Metadata } from 'next';
import CustomStatuesClient from './CustomStatuesClient';

export const metadata: Metadata = {
  title: 'Custom 3D Printed Statues, Family Portraits & Deity Idols',
  description:
    'Turn your memories into something extraordinary. Custom human statues, family portraits, couple statues, personalised gifts, and religious idols sculpted and finished by LAYER XYZ.',
  keywords: [
    'Custom 3D printed statues India',
    'Custom portrait bust Coimbatore',
    'Family and couple 3D statue',
    '3D printed Hindu deity idols',
  ],
  alternates: {
    canonical: 'https://layerxyz.vercel.app/custom-statues',
  },
};

export default function CustomStatuesPage() {
  return <CustomStatuesClient />;
}
