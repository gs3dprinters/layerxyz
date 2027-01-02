/** Extra help shown under each free tool, by slug */
export const TOOL_GUIDES: Record<string, { title: string; items: { title: string; text: string }[] }> = {
  'stl-viewer': {
    title: 'STL, 3MF and OBJ files explained',
    items: [
      {
        title: 'STL',
        text: 'The most common file for 3D printing. It holds only the surface, as triangles, with no colour and no unit of size. That is why some models open 25.4 times too small or too large: they were drawn in inches.',
      },
      {
        title: '3MF',
        text: 'A newer format that Bambu Studio, OrcaSlicer and PrusaSlicer use. It can hold several objects, colours, print settings and the correct unit in one file.',
      },
      {
        title: 'OBJ',
        text: 'Common for sculpted models and scans. It can come with separate colour files, which don’t matter for a single-colour print.',
      },
    ],
  },
  '3mf-to-stl': {
    title: '3MF or STL: which should you use?',
    items: [
      {
        title: 'Keep 3MF for your own projects',
        text: 'It saves the objects, colours and print settings together, so you can open the project later and print it the same way.',
      },
      {
        title: 'Use STL to share the shape',
        text: 'Almost every slicer, CAD program and print service opens STL. It is the safe choice for older software or for asking someone else to print it.',
      },
      {
        title: 'Check the plate first',
        text: 'A 3MF project often holds several objects. Save each one separately if you want to print or send only some of them.',
      },
    ],
  },
  'stl-compressor': {
    title: 'Why STL files get so large',
    items: [
      {
        title: 'Too many triangles',
        text: 'Scans and sculpted models can hold millions of triangles, far more than a printer can show. Every triangle adds to the file.',
      },
      {
        title: 'When to make it smaller',
        text: 'When a slicer is slow, a file is over an upload limit, or you need to send it on WhatsApp or by email.',
      },
      {
        title: 'When to leave it alone',
        text: 'Keep the original if it has fine engraving or exact holes, or if you may edit it later. Save the smaller one as a copy.',
      },
    ],
  },
  'stl-splitter': {
    title: 'Tips for splitting a large model',
    items: [
      {
        title: 'Split it instead of shrinking it',
        text: 'Scaling a statue down to fit the bed also shrinks the face and hands. Splitting keeps every detail at full size.',
      },
      {
        title: 'Use the cut to avoid supports',
        text: 'A flat cut gives each part a flat base to stand on. A good cut can remove overhangs that would need support.',
      },
      {
        title: 'Print every part the same way',
        text: 'Use the same filament roll, layer height and settings for all the parts. Small differences show at the seam.',
      },
    ],
  },
  'stl-hollower': {
    title: 'Hollowing a model that prints well',
    items: [
      {
        title: 'Hollow thick models',
        text: 'Busts and statues save the most, because they have a lot of volume inside. Thin models have little to remove.',
      },
      {
        title: 'Use two drain holes',
        text: 'One lets resin out while the other lets air in. Put them where nobody will see them, such as under the base.',
      },
      {
        title: 'Check the wall before you print',
        text: 'Slide through the model and look at the thinnest places. A large model needs a thicker wall so that it doesn’t flex or crack.',
      },
    ],
  },
  'printability-checker': {
    title: 'How to fix the most common problems',
    items: [
      {
        title: 'Walls that are too thin',
        text: 'Thicken them in your CAD program, or print the model larger. A smaller nozzle also helps with fine details.',
      },
      {
        title: 'Overhangs',
        text: 'Turn the model so that fewer surfaces hang in the air, split it at a flat cut, or turn on supports in your slicer.',
      },
      {
        title: 'Holes in the surface',
        text: 'Most slicers can repair small gaps when they open the file. If the gap is large, close it in the program that made the model.',
      },
    ],
  },
  'stl-measure': {
    title: 'When measuring saves a failed print',
    items: [
      {
        title: 'Parts that have to fit',
        text: 'Check the hole, slot or clip against the real object before you print. Leave a small gap between parts that slide together. About 0.2 to 0.4 mm is a good first test on a filament printer.',
      },
      {
        title: 'Models with no size',
        text: 'Scans and downloads are often the wrong size. Measure one thing you know, type its real size, and the rest follows.',
      },
      {
        title: 'Screw holes',
        text: 'Measure across the corners of the hole. An M3 screw needs a hole a little over 3 mm to pass through freely.',
      },
    ],
  },
  'stl-to-step': {
    title: 'Convert the STL or redraw the part?',
    items: [
      {
        title: 'Convert it',
        text: 'Good for parts with flat sides that need a small change, such as a new hole, a cut or a longer side.',
      },
      {
        title: 'Redraw it',
        text: 'Better when you need true round holes, exact dimensions or a drawing for a machinist. Use the converted file as a guide to trace over.',
      },
      {
        title: 'What a STEP file adds',
        text: 'An STL is a shell of triangles. A STEP file describes a solid with faces and edges that CAD programs can select, measure and edit.',
      },
    ],
  },
  'lithophane-generator': {
    title: 'How to get a good lithophane',
    items: [
      {
        title: 'Choose the right photo',
        text: 'Faces with soft side light work well. Crop out busy backgrounds, and avoid photos that are very dark all over.',
      },
      {
        title: 'Make it big enough',
        text: 'Small faces lose detail. For a portrait, start at about 100 mm wide, and go larger for a group photo.',
      },
      {
        title: 'Match the shape to the light',
        text: 'Flat suits a window or a light box. Curved stands up by itself in front of a small lamp. Round goes over an LED light.',
      },
    ],
  },
};
