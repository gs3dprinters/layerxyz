export interface FreeTool {
  slug: string;
  href: string;
  name: string;
  summary: string;
}

/** The free tools, in the order they are listed on /tools */
export const FREE_TOOLS: FreeTool[] = [
  {
    slug: 'stl-viewer',
    href: '/tools/stl-viewer',
    name: 'Online STL Viewer',
    summary: 'Open a 3D model in your browser. Check its size, volume and mesh, and look inside.',
  },
  {
    slug: '3mf-to-stl',
    href: '/tools/3mf-to-stl',
    name: '3MF to STL Converter',
    summary: 'Turn 3MF files into STL, with one file for each object if you want.',
  },
  {
    slug: 'stl-compressor',
    href: '/tools/stl-compressor',
    name: 'STL File Compressor',
    summary: 'Make an STL file smaller and see how little its shape changes.',
  },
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
