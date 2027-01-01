export interface FreeTool {
  slug: string;
  href: string;
  name: string;
  summary: string;
}

/** The free tools, in the order they are listed on /tools */
export const FREE_TOOLS: FreeTool[] = [
  {
    slug: 'stl-splitter',
    href: '/tools/stl-splitter',
    name: 'STL Splitter',
    summary: 'Cut a large model into parts that fit your printer, with pegs to line them up.',
  },
  {
    slug: 'stl-hollower',
    href: '/tools/stl-hollower',
    name: 'STL Hollower',
    summary: 'Hollow a solid model to an even wall and add drain holes for resin.',
  },
  {
    slug: 'instant-quote',
    href: '/instant-quote',
    name: '3D Print Price Calculator',
    summary: 'See what your model weighs when printed and what it costs to have us print it.',
  },
];
