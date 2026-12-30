// All of Adrita's content lives here so text, links and files can be swapped
// without touching layouts. `null` means "not supplied yet": the UI shows an
// honest pending state instead of an invented value.

export const identity = {
  name: "Adrita Guha",
  greeting: "hello, world!",
  heading: "Hi, I'm Adrita.",
  title: "Computer Science Student",
  university: "Asian University for Women",
  intro:
    "A curious Computer Science student who learns best by building, experimenting, and turning new ideas into things people can actually use.",
  cvUrl: null as string | null,
  githubUrl: null as string | null,
  linkedinUrl: null as string | null,
};

export const navItems = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
] as const;

export const about = {
  heading: "A little about me.",
  paragraphs: [
    "I'm Adrita, an undergraduate Computer Science student at Asian University for Women, with a curiosity for technology and a love for creating things.",
    "I enjoy exploring how things work, solving problems, and turning ideas into something tangible. Whether it's developing an application, experimenting with a new technology, designing an interface, or working on a research project, I love the process of learning through building.",
    "Beyond coding, I'm someone who enjoys exploring different interests, taking on new challenges and finding inspiration in unexpected places.",
    "I believe there's always something new to learn, something interesting to create, and a different way to approach a problem.",
  ],
  // Each trait echoes a line from Adrita's own words above.
  traits: [
    { key: "problem", label: "Problem Solving", echo: "…exploring how things work, solving problems, and turning ideas into something tangible." },
    { key: "creativity", label: "Creativity", echo: "…a curiosity for technology and a love for creating things." },
    { key: "curiosity", label: "Curiosity", echo: "…there's always something new to learn, something interesting to create." },
    { key: "building", label: "Learning by Building", echo: "…I love the process of learning through building." },
  ],
} as const;

export const academics = {
  heading: "Where my journey is taking me.",
  university: "Asian University for Women",
  role: "Undergraduate Computer Science Student",
};

export const skills = {
  heading: "Things I'm Learning & Using",
  groups: [
    { key: "languages", title: "Programming Languages", items: ["C", "Java", "Python", "JavaScript", "PHP"] },
    { key: "web", title: "Web Technologies", items: ["HTML5"] },
    { key: "design", title: "Design Tools", items: ["Figma", "Uizard", "Canva", "Adobe Express"] },
    { key: "productivity", title: "Productivity Tools", items: ["Microsoft Office", "Google Workspace"] },
  ],
} as const;

export type Project = {
  slug: string;
  title: string;
  category: string;
  achievement: string | null;
  description: string | null;
  tags: string[];
  url: string | null;
  githubUrl: string | null;
  image: string | null;
  featured: boolean;
};

export const projectsHeading = "Things I've Built";

export const projects: Project[] = [
  {
    slug: "robitrail",
    title: "RobiTrail",
    category: "bdapps Tech Quest 2026",
    achievement: "Champion",
    description: null,
    tags: ["React", "TypeScript", "Three.js", "GSAP", "Firebase", "Google AI Studio", "Lovable"],
    url: "https://robitrail.teamtorongo.workers.dev/",
    githubUrl: null,
    image: null,
    featured: true,
  },
  {
    slug: "herwill",
    title: "HerWill",
    category: "HerWill Tech for Her AI Hackathon 2026",
    achievement: "First Runner-up",
    description: null,
    tags: [],
    url: null,
    githubUrl: null,
    image: null,
    featured: true,
  },
  {
    slug: "nasa-mission-27",
    title: "NASA Mission 27",
    category: "NASA Space Apps Challenge",
    achievement: null,
    description: null,
    tags: [],
    url: "https://mission27-m27.lovable.app",
    githubUrl: null,
    image: null,
    featured: false,
  },
  {
    slug: "auw-chess-club",
    title: "AUW Chess Club Official Website",
    category: "Club website",
    achievement: null,
    description: "Designed and published using Canva.",
    tags: ["Canva"],
    url: "https://chessclub-auw2626.my.canva.site",
    githubUrl: null,
    image: null,
    featured: false,
  },
  {
    slug: "armedxis",
    title: "ARMEDXIS",
    category: "Academic database research project",
    achievement: null,
    description: null,
    tags: [],
    url: null,
    githubUrl: null,
    image: null,
    featured: false,
  },
  {
    slug: "xyren",
    title: "Xyren",
    category: "Academic AI security research project",
    achievement: null,
    description: null,
    tags: [],
    url: null,
    githubUrl: null,
    image: null,
    featured: false,
  },
];

export const research = {
  heading: "Exploring Beyond the Classroom",
  papers: [
    {
      code: "ARMEDXIS",
      field: "Academic database research project",
      title:
        "Design and Implementation of a Relational Database System for Cross-Provider Drug-Interaction and Allergy Checking in Clinical Prescriptions.",
    },
    {
      code: "Xyren",
      field: "Academic AI security research project",
      title:
        "Forensic Detection of Backdoor Attacks in Deep Learning-Based Medical Diagnosis: A Study on Chest X-Ray Classification.",
    },
  ],
} as const;

export const experience = {
  heading: "Where I've Contributed",
  items: [
    { year: "2026", role: "Teaching Assistant", detail: "Intro to Computer Programming" },
    { year: "2026", role: "Teaching Assistant", detail: "Calculus I" },
    { year: "2026", role: "AUW Entrance Examination Assistant", detail: null },
    { year: "2025", role: "Teaching Assistant", detail: "Computer Literacy" },
  ],
} as const;

export const leadership = {
  heading: "Beyond the Classroom",
  items: [
    { period: "2026–Present", role: "Founder & President", org: "AUW Chess Club", ongoing: true },
    { period: "2026–Present", role: "Graphics Designer", org: "AUW Hult Prize 2027", ongoing: true },
    { period: "2026–Present", role: "Treasurer", org: "AUW MUN Club", ongoing: true },
    { period: "May 2025–Present", role: "Member", org: "Google Women Techmakers Community", ongoing: true },
    { period: "2025–2026", role: "Event Coordinator", org: "AUW Badminton Club", ongoing: false },
    { period: "May 2025–Present", role: "General Member", org: "AUW Japanese Club", ongoing: true },
    { period: "2026", role: "Volunteer", org: "AUW Hult Prize 2026", ongoing: false },
  ],
} as const;

export type Achievement = {
  title: string;
  lines: string[];
  prominent: boolean;
  certificateUrl: string | null;
};

export const achievements = {
  heading: "Some Things I'm Proud Of",
  subtitle: "Different moments, each one a reminder to keep showing up.",
  items: [
    { title: "bdapps Tech Quest 2026", lines: ["Champion."], prominent: true, certificateUrl: null },
    { title: "HerWill Tech for Her AI Hackathon 2026", lines: ["First Runner-up."], prominent: true, certificateUrl: null },
    { title: "Hult Prize 2025", lines: ["Finalist at Hult Prize 2025 at AUW."], prominent: false, certificateUrl: null },
    {
      title: "Chess Champion",
      lines: ["Inter-House Chess Competition 2023.", "Chattogram Cantonment Public College, Chattogram."],
      prominent: false,
      certificateUrl: null,
    },
    { title: "CCPC Chess Champion 2022", lines: [], prominent: false, certificateUrl: null },
    {
      title: "Experience Japan Program 2016",
      lines: ["27 March – 2 April 2017.", "Organized by HIDA Research Institute, Japan."],
      prominent: false,
      certificateUrl: null,
    },
  ] as Achievement[],
};

export const interests = {
  heading: "Outside my little world of code.",
  items: ["Chess", "Travel", "Creativity"],
} as const;

export const contact = {
  heading: "Let's make something fun.",
  description:
    "Have a project, opportunity, event idea, or simply a good book recommendation? My inbox is open.",
};

export const footerLine = "Built with curiosity, code & a little bit of chaos 🐈";
