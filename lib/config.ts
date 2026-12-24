/**
 * LAYER XYZ — Central Studio Configuration
 * 
 * Environment variables can be supplied in .env.local:
 * - NEXT_PUBLIC_WHATSAPP_NUMBER
 * - NEXT_PUBLIC_CONTACT_EMAIL
 * - NEXT_PUBLIC_SITE_URL
 * - NEXT_PUBLIC_INSTAGRAM_URL
 */

// Business WhatsApp Number (with country code, digits only)
export const BUSINESS_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918610549543";

export const STUDIO_INFO = {
  name: "LAYER XYZ",
  legalName: "LAYER XYZ",
  tagline: "Ideas. Designed. Manufactured.",
  phone: "8610549543",
  phoneDisplay: "+91 86105 49543",
  whatsappUrl: `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}`,
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  description:
    "Transforming ideas into physical products through creative design and advanced 3D printing. Custom sculptures, God idols, personalised gifts, CAD design, rapid prototyping, and industrial manufacturing in Coimbatore, Tamil Nadu, India.",
  productionStatement:
    "Designed and 3D printed in our Coimbatore studio, with specialist finishing partners for selected projects.",
  city: "Coimbatore",
  state: "Tamil Nadu",
  country: "India",
  locationDisplay: "Coimbatore, Tamil Nadu, India",
  /** Empty hides email across the site. Set NEXT_PUBLIC_CONTACT_EMAIL once a working mailbox exists. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://layerxyz.vercel.app",
  manufacturingPricing: {
    startingLabel: "3D Printing Starting at ₹5/gram",
    shortRate: "Starting at ₹5/gram",
    disclaimer:
      "Final pricing depends on material, geometry, quantity, print time and finishing requirements.",
  },
  paymentTerms: {
    advancePercentage: 50,
    shippingPercentage: 50,
    summary: "50% advance before work begins · 50% during the shipping process",
    details:
      "For customised projects and manufacturing runs, production begins after design confirmation and a 50% advance payment. The remaining 50% is payable during the shipping process before final delivery. Shipping charges are additional and calculated based on parcel weight, dimensions, and destination.",
  },
  acceptedCadFormats: [".stl", ".step", ".stp", ".obj", ".3mf"],
  acceptedUploadFormats: [".stl", ".step", ".stp", ".obj", ".3mf", ".zip", ".pdf", ".png", ".jpg", ".jpeg", ".webp"],
  materialsSupported: [
    {
      name: "PLA",
      category: "Standard Biopolymer",
      desc: "Clean dimensional accuracy and crisp surface finish, well suited for visual prototypes, statues, enclosures, and display objects.",
    },
    {
      name: "PLA+",
      category: "Enhanced Toughness Polymer",
      desc: "Higher impact resistance and stronger layer adhesion than standard PLA, suited for durable sculptures, jigs, and structural housings.",
    },
    {
      name: "PETG",
      category: "Durable Co-Polyester",
      desc: "Good mechanical toughness, moisture tolerance, and moderate thermal resistance for functional mechanical components and enclosures.",
    },
    {
      name: "ABS",
      category: "Heat-Resistant Engineering Plastic",
      desc: "Tough and handles more heat than PLA or PETG, suited for housings, covers, and working parts that get warm. ₹7/gram.",
    },
    {
      name: "Project-Specific Filaments",
      category: "Quoted Upon Request",
      desc: "Other technical FDM materials can be reviewed and sourced based on project volume, geometry, and end-use requirements.",
    },
  ],
  standardStatuePricing: [
    {
      height: "10 Inch",
      heightMm: "~250 mm",
      price: 8499,
      description: "Compact desk and shelf display scale",
      includes: [
        "3D digital portrait sculpting from your photos",
        "Digital preview confirmation prior to printing",
        "Studio 3D printing in durable PLA / PLA+",
        "Support removal, sanding cleanup & pedestal base",
      ],
    },
    {
      height: "15 Inch",
      heightMm: "~380 mm",
      price: 13999,
      description: "Substantial mantelpiece and living room sculpture",
      includes: [
        "3D digital portrait sculpting from your photos",
        "Digital preview confirmation prior to printing",
        "Multi-stage studio 3D printing & alignment",
        "Support removal, surface prep & display plinth",
      ],
    },
    {
      height: "18 Inch",
      heightMm: "~455 mm",
      price: 17999,
      description: "Statement commemorative heirloom statue",
      includes: [
        "High-detail 3D sculpting from reference photos",
        "Digital preview confirmation prior to printing",
        "Large-format sectional printing & precision assembly",
        "Support cleanup, surface preparation & reinforced base",
      ],
    },
  ],
};

/** Settings for the /instant-quote page. Change a rate here and the whole page follows. */
export const INSTANT_QUOTE = {
  /** Rate in rupees per gram, density in grams per cm³. The first one is preselected. */
  materials: {
    "PLA+": { ratePerGram: 5, density: 1.24 },
    PLA: { ratePerGram: 5, density: 1.24 },
    PETG: { ratePerGram: 5, density: 1.27 },
    ABS: { ratePerGram: 7, density: 1.04 },
  },
  /** Percent of the inside that is filled */
  infillOptions: [
    { value: 15, label: "15%", use: "Display pieces, gifts and statues" },
    { value: 30, label: "30%", use: "Everyday parts that get handled" },
    { value: 50, label: "50%", use: "Brackets and parts under load" },
    { value: 100, label: "100%", use: "Completely solid" },
  ],
  /** Two printed outlines at a 0.4 mm nozzle */
  wallThicknessMm: 0.87,
  buildVolumeMm: 256,
  maxFileMb: 100,
};
