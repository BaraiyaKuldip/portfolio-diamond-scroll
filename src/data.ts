export const profile = {
  first: "Kuldip",
  last: "Baraiya",
  role: "Frontend Developer",
  specialty: "React.js",
  secondary: "Creative Developer",
  location: "Bhavnagar, India",
  email: "baraiyakuldip302@gmail.com",
  experience: "2 years in frontend development with React",
  education: "",
  interests: "Motion studies, interactive typography and real-time graphics",
  availability: "Available for selected projects",
  resume: "/resume.pdf",
  social: {
    GitHub: "https://github.com/baraiyakuldip",
    LinkedIn: "https://www.linkedin.com/in/kuldip-baraiya-761277217",
    Instagram: "https://www.instagram.com/k.p.1.2.3.4",
    X: "https://x.com/baraiyakuldip",
  },
};
export const name = `${profile.first} ${profile.last}`;
export const chapters = [
  "Origin",
  "My universe",
  "Creative DNA",
  "Selected work",
  "Process",
  "Playground",
  "The human",
  "Finale",
];
export const stops = [0, 0.12, 0.24, 0.36, 0.65, 0.75, 0.84, 0.92, 1];
export const targets = [0, 0.184, 0.26, 0.39, 0.66, 0.79, 0.88, 1];
export const skills = [
  [
    "Frontend",
    "HTML5",
    "CSS3",
    "JavaScript",
    "TypeScript",
    "React.js",
    "Next.js",
  ],
  [
    "Creative development",
    "Three.js",
    "React Three Fiber",
    "GSAP",
    "WebGL",
    "GLSL",
    "Motion",
  ],
  [
    "Design & UI",
    "Figma",
    "Responsive design",
    "Design systems",
    "Interaction design",
    "Accessibility",
  ],
  [
    "Tools",
    "Git",
    "GitHub",
    "Vite",
    "REST APIs",
    "Zustand",
    "Performance optimization",
  ],
];
export const details = [
  [
    "Semantic structure",
    "Layout and animation",
    "Browser logic",
    "Typed component contracts",
    "Composable interfaces",
    "React rendering framework",
  ],
  [
    "Real-time scenes",
    "Declarative 3D",
    "Animation timelines",
    "GPU graphics",
    "Custom shaders",
    "UI transitions",
  ],
  [
    "Interface prototypes",
    "Fluid layouts",
    "Reusable patterns",
    "Input feedback",
    "Inclusive interfaces",
  ],
  [
    "Version history",
    "Collaborative review",
    "Frontend builds",
    "Client-server communication",
    "Shared state",
    "Rendering budgets",
  ],
];
export const process = [
  [
    "Discover",
    "Define the audience, the problem and what a good outcome looks like.",
  ],
  [
    "Design",
    "Map the interactions. Explore rhythm and visual direction in small prototypes.",
  ],
  [
    "Develop",
    "Build responsive React components around real content and clear states.",
  ],
  [
    "Refine",
    "Tune the motion, measure rendering costs and check keyboard access.",
  ],
  [
    "Deliver",
    "Test across devices, deploy and document the details that matter.",
  ],
];
export const projects = [
  [
    "Aether",
    "Digital agency platform",
    "A spatial identity for a studio working between art and technology.",
    "#a8ddff",
    "React, WebGL, Creative Development",
    "How can a studio show its range without losing a singular voice?",
    "Pair a fluid metallic signature with a strict editorial grid.",
    "Separate the type layer from the 3D ribbon so the navigation stays crisp at every pixel density.",
    "An airy studio index anchored by one sculptural gesture.",
  ],
  [
    "Orbit",
    "E-commerce experience",
    "Performance footwear, viewed from every angle.",
    "#ff7043",
    "React, UI Development",
    "A shoe needs to feel fast while the buying decision stays unhurried.",
    "Use a single hot color, compressed type and a suspended product.",
    "Keep size selection in document flow while product imagery moves independently.",
    "A product story that brings fit and form into the same frame.",
  ],
  [
    "Nexus",
    "Analytics dashboard",
    "A quieter control surface for complex streams of data.",
    "#c4a8ff",
    "React, WebGL, UI Development, Experiments",
    "Multiple signals compete for the same small area.",
    "Reserve luminous color for the live signal and mute the controls.",
    "Sample the waveform to viewport width and keep precise values in accessible HTML.",
    "A dashboard concept with a clear distinction between trend and detail.",
  ],
  [
    "Forma",
    "Architecture portfolio",
    "An editorial archive of light, material and built space.",
    "#eedabb",
    "React, Creative Development",
    "How do you translate the scale of a building to a pocket screen?",
    "Contrast intimate material details with panoramic views.",
    "Build a fluid type scale and use art-directed crops rather than shrinking a desktop spread.",
    "A restrained digital monograph that gives each space room.",
  ],
].map(([title, category, description, accent, stack, ...study], id) => ({
  id,
  slug: title.toLowerCase(),
  title,
  category,
  description,
  accent,
  stack: stack.split(", "),
  study,
  image: `/work${id}.webp`,
  year: "2026",
  role: "Creative frontend concept",
  liveUrl: "",
  githubUrl: "",
}));
export const num = (n: number) => String(n + 1).padStart(2, "0");
export const labs = [
  [
    "Particle field",
    "Move through the cloud to repel its particles.",
    "Canvas · Verlet-style motion",
  ],
  [
    "Liquid image",
    "Drag across the image to bend its surface.",
    "Canvas · Pixel displacement",
  ],
  [
    "Morphology",
    "Move horizontally to fold the mesh.",
    "Three.js · Parametric geometry",
  ],
  [
    "Kinetic type",
    "Pull the letters away from their baseline.",
    "Canvas · Typography",
  ],
  [
    "Light waves",
    "Steer the interference pattern with your pointer.",
    "WebGL · GLSL",
  ],
  [
    "Gravity",
    "Move the attractor to pull satellites into orbit.",
    "Canvas · Newtonian motion",
  ],
];
