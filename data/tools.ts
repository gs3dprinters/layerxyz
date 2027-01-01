export const TOOL_GROUPS = ['Check your model', 'Get it ready to print', 'Convert files', 'Make something new'] as const;

export interface FreeTool {
  group: (typeof TOOL_GROUPS)[number];
  slug: string;
  href: string;
  name: string;
  summary: string;
}

/** The free tools, in the order they are listed on /tools */
export const FREE_TOOLS: FreeTool[] = [
  {
    group: 'Check your model',
    slug: 'stl-viewer',
    href: '/tools/stl-viewer',
    name: 'Online STL Viewer',
    summary: 'Open a 3D model in your browser. Check its size, volume and mesh, and look inside.',
  },
  {
    group: 'Convert files',
    slug: '3mf-to-stl',
    href: '/tools/3mf-to-stl',
    name: '3MF to STL Converter',
    summary: 'Turn 3MF files into STL, with one file for each object if you want.',
  },
  {
    group: 'Get it ready to print',
    slug: 'stl-compressor',
    href: '/tools/stl-compressor',
    name: 'STL File Compressor',
    summary: 'Make an STL file smaller and see how little its shape changes.',
  },
  {
    group: 'Get it ready to print',
    slug: 'stl-splitter',
    href: '/tools/stl-splitter',
    name: 'STL Splitter',
    summary: 'Cut a large model into parts that fit your printer, with pegs to line them up.',
  },
  {
    group: 'Get it ready to print',
    slug: 'stl-hollower',
    href: '/tools/stl-hollower',
    name: 'STL Hollower',
    summary: 'Hollow a solid model to an even wall and add drain holes for resin.',
  },
  {
    group: 'Check your model',
    slug: 'instant-quote',
    href: '/instant-quote',
    name: '3D Print Price Calculator',
    summary: 'See what your model weighs when printed and what it costs to have us print it.',
  },
  {
    group: 'Check your model',
    slug: 'printability-checker',
    href: '/tools/printability-checker',
    name: '3D Model Printability Checker',
    summary: 'Find thin walls, overhangs, holes and other problems before you print.',
  },
  {
    group: 'Check your model',
    slug: 'stl-measure',
    href: '/tools/stl-measure',
    name: 'STL Measurement Tool',
    summary: 'Measure distances, angles and hole sizes on a 3D model, then resize it to match.',
  },
  {
    group: 'Convert files',
    slug: 'stl-to-step',
    href: '/tools/stl-to-step',
    name: 'STL to STEP Converter',
    summary: 'Turn a mesh into a solid that CAD programs can open and edit.',
  },
  {
    group: 'Make something new',
    slug: 'lithophane-generator',
    href: '/tools/lithophane-generator',
    name: 'Lithophane Generator',
    summary: 'Turn a photo into a panel that shows the picture when light shines through.',
  },
];
