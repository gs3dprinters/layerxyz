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
    "Transforming ideas into physical products through creative design and advanced 3D printing. Custom sculptures, God idols, personalised gifts, CAD design, rapid prototyping, and industrial manufacturing in Tiruppur, Tamil Nadu, India.",
  city: "Tiruppur",
  state: "Tamil Nadu",
  country: "India",
  locationDisplay: "Tiruppur, Tamil Nadu, India",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "studio@layerxyz.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://layerxyz.vercel.app",
  manufacturingPricing: {
    startingLabel: "3D PRINTING STARTING AT ₹5/GRAM",
    shortRate: "Starting at ₹5/gram",
    disclaimer:
      "Final pricing depends on material selection, part geometry, infill density, print time, quantity, and post-processing or finishing requirements.",
  },
  paymentTerms: {
    advancePercentage: 50,
    shippingPercentage: 50,
    summary: "50% advance before work begins · 50% during the shipping process",
    details:
      "For customised projects and manufacturing runs, production begins after design confirmation and a 50% advance payment. The remaining 50% is payable during the shipping process before final delivery. Shipping charges are additional and calculated by parcel weight and destination.",
  },
  acceptedCadFormats: [".stl", ".step", ".stp", ".obj", ".3mf"],
  acceptedUploadFormats: [".stl", ".step", ".stp", ".obj", ".3mf", ".zip", ".pdf", ".png", ".jpg", ".jpeg", ".webp"],
  materialsSupported: [
    {
      name: "PLA",
      category: "Standard Studio Biopolymer",
      desc: "Clean dimensional accuracy and crisp surface aesthetics, well suited for visual prototypes, enclosures, and custom display items.",
    },
    {
      name: "PLA+",
      category: "Enhanced Toughness Polymer",
      desc: "Higher impact strength and layer adhesion than standard PLA, suited for durable statues, functional jigs, and structural housings.",
    },
    {
      name: "PETG",
      category: "Durable Functional Co-Polyester",
      desc: "Moisture resistant with strong mechanical toughness and higher thermal tolerance for industrial components and end-use brackets.",
    },
    {
      name: "Additional Materials on Request",
      category: "Application-Specific Polymers",
      desc: "Flexible TPU and engineering-grade filaments or resins can be sourced and quoted based on component specifications.",
    },
  ],
  standardStatuePricing: [
    { height: "10 Inch", heightMm: "~250 mm", price: 8499, description: "Compact desk and shelf display scale" },
    { height: "15 Inch", heightMm: "~380 mm", price: 13999, description: "Substantial mantelpiece and living room sculpture" },
    { height: "18 Inch", heightMm: "~455 mm", price: 17999, description: "Statement commemorative heirloom statue" },
  ],
};
