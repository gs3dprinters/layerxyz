export interface Service {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  capabilities: string[];
  specs: {
    tolerances: string;
    layerHeights: string;
    buildEnvelope: string;
    primaryApplications: string;
  };
  details: string;
}

export const SERVICES: Service[] = [
  {
    id: "custom-3d-printing",
    number: "01",
    title: "CUSTOM 3D PRINTING",
    subtitle: "Precision Digital Fabrication",
    description:
      "Carefully produced printing for custom designs, components, models and one-off creations. Prepared for clean form and consistent layer quality.",
    image: "/images/studio/prolet-custom-cap.webp",
    capabilities: [
      "One-off custom models & geometry",
      "Low-volume bespoke production",
      "Fine surface resolution",
      "High-density structural infill patterns",
    ],
    specs: {
      tolerances: "Careful component fit",
      layerHeights: "Selectable resolution",
      buildEnvelope: "Standard single-build up to 400 × 400 × 450 mm",
      primaryApplications: "Component replacements, custom enclosures, bespoke gifts",
    },
    details:
      "Every print starts with model inspection. We adjust orientation, layer line trajectory, and wall counts to match whether your object prioritizes aesthetic smoothness or load-bearing resilience.",
  },
  {
    id: "statues-sculptures",
    number: "02",
    title: "STATUES & SCULPTURES",
    subtitle: "Sculptural Scale & Figurative Craft",
    description:
      "Detailed figurines, character models and statement-scale sculptures built from digital designs. From delicate tabletop miniatures to commanding life-size centrepieces.",
    image: "/images/instagram/lord-vishnu-statue.webp",
    capabilities: [
      "Expressive anatomy & digital characters",
      "Multi-part modular statue assembly",
      "Internal structural armature integration",
      "Surface smoothing & satin priming",
    ],
    specs: {
      tolerances: "Interlocking modular joint dovetailing",
      layerHeights: "Fine detail surfaces",
      buildEnvelope: "Modular assemblies up to 2.5+ meters",
      primaryApplications: "Art installations, studio lobbies, character collectibles, brand mascots",
    },
    details:
      "We convert complex digital sculpts into physical reality. For sculptures that surpass ordinary build plates, our multi-stage indexing ensures clean joining and solid balance.",
  },
  {
    id: "prototyping",
    number: "03",
    title: "PROTOTYPING",
    subtitle: "Rapid Iteration & Physical Proofing",
    description:
      "Turn concepts into physical prototypes quickly, iterate faster and validate ideas in the real world. Test fit, feel, ergonomics, and spatial interaction before tooling.",
    image: "/images/studio/industrial-vent-component.webp",
    capabilities: [
      "Ergonomic verification models",
      "Functional snap-fits & living hinges",
      "Brass heat-set threaded inserts",
      "Iterative revision turnaround",
    ],
    specs: {
      tolerances: "Carefully checked component fits",
      layerHeights: "0.12mm – 0.20mm functional balance",
      buildEnvelope: "Rapid modular iteration volumes",
      primaryApplications: "Electronics casings, handheld devices, automotive concepts, robotics",
    },
    details:
      "Careful execution with rapid turnaround. We work alongside product designers and creators to transform revisions into physical check-models within days.",
  },
  {
    id: "custom-fabrication",
    number: "04",
    title: "CUSTOM FABRICATION",
    subtitle: "Large-Format Multi-Piece Engineering",
    description:
      "Complex, oversized or multi-part projects engineered, printed and assembled to specification. When standard machines hit their limits, our fabrication pipeline begins.",
    image: "/images/studio/sectional-bust-production.webp",
    capabilities: [
      "Multi-piece algorithmic mesh slicing",
      "Keyed alignment joints & dowel pin sockets",
      "Composite core reinforcement",
      "Full hands-on post-processing & bonding",
    ],
    specs: {
      tolerances: "Seamless modular joinery",
      layerHeights: "Adaptive variable layer heights",
      buildEnvelope: "Architectural & human scale (multi-meter)",
      primaryApplications: "Stage props, exhibition stands, architectural pavilions, retail features",
    },
    details:
      "Large builds require deliberate structural engineering. We analyze load vectors, design hidden structural skeletons, and craft indexed joint networks for seamless physical assembly.",
  },
];
