// All of Adrita's content lives here so text, links and files can be swapped
// without touching layouts. `null` means "not supplied yet": the UI shows an
// honest pending state instead of an invented value.

export const identity = {
  name: "Adrita Guha",
  greeting: "hello, world!",
  heading: "I'm Adrita.",
  role: "Undergraduate",
  major: "B.Sc. in Computer Science",
  institution: "Asian University for Women (AUW)",
  title: "Computer Science Student",
  university: "Asian University for Women",
  intro:
    "A curious Computer Science student who learns best by building, experimenting, and turning new ideas into things people can actually use.",
  photoUrl: "/assets/aistudio/adrita_0f553c79.jpg",
  cvUrl: null as string | null,
  githubUrl: "https://github.com/AdriTa0-0" as string | null,
  linkedinUrl: "https://www.linkedin.com/in/adrita-guha-28413a372/" as string | null,
};

export const navItems = [
  { id: "top", label: "Home" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Awards" },
  { id: "projects", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "creations", label: "Visuals" },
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

export type ProfessionalSkill = {
  title: string;
  provider: string;
  certificateUrl: string | null;
};

export const skills = {
  heading: "Skills I'm Nurturing",
  technical: [
    {
      key: "languages",
      title: "Programming Languages & Web",
      items: ["Python", "Java", "C", "JavaScript", "HTML5", "CSS3", "React", "Three.js", "PHP", "SQL"],
    },
    {
      key: "software",
      title: "Tools, Cloud & Creative Software",
      items: [
        "Git",
        "GitHub",
        "VS Code",
        "Firebase",
        "Cloudflare",
        "Figma",
        "Canva",
        "Adobe Express",
        "Uizard",
        "Google Workspace",
        "Microsoft Office Suite",
      ],
    },
  ],
  professional: [
    {
      title: "“C for Everyone: Programming Fundamentals”",
      provider: "Course by University of California, Santa Cruz on Coursera",
      certificateUrl: "/assets/aistudio/1_C_for_Everyone_69d90afe.png",
    },
    {
      title: "“CS50x: Introduction to Computer Science”",
      provider: "Harvard University",
      certificateUrl: "/assets/aistudio/13_CS50x_565482ea.png",
    },
    {
      title: "“Introduction to Cybersecurity Awareness”",
      provider: "Course by HP LIFE Foundation",
      certificateUrl: "/assets/aistudio/2_Introduction_to_Cybersecurity_Awareness_b1bb4bd8.png",
    },
    {
      title: "“Digital Drawing with Photoshop”",
      provider: "Course by Grameenphone Academy",
      certificateUrl: "/assets/aistudio/12_Digital_drawing_with_photoshop_dd23efe4.jpg",
    },
    {
      title: "“Generative AI for Educators Certificate”",
      provider: "Course by Google",
      certificateUrl: "/assets/aistudio/4_Generative_AI_for_Educators_09df6614.png",
    },
    {
      title: "“Graphic Design Essentials”",
      provider: "Course by Canva",
      certificateUrl: "/assets/aistudio/15_Graphic_Design_Essentials_8409280e.jpg",
    },
    {
      title: "“Level Up Your On-Campus Leadership”",
      provider: "Workshop by KONNECT",
      certificateUrl: "/assets/aistudio/8_Level_Up_Your_On-Campus_Leadership_b7f3a70c.jpg",
    },
  ] as ProfessionalSkill[],
} as const;

export type Project = {
  slug: string;
  title: string;
  category: string;
  subtitle?: string;
  year: string;
  achievement: string | null;
  description: string | null;
  bullets: string[];
  tags: string[];
  url: string | null;
  youtubeUrl?: string | null;
  githubUrl: string | null;
  certificateUrl: string | null;
  hasCertificateSlot?: boolean;
  hideGithub?: boolean;
  hasInlineChess?: boolean;
  image: string | null;
  featured: boolean;
};

export const projectsHeading = "Project I've worked on";

export const projects: Project[] = [
  {
    slug: "auw-chess-club",
    title: "AUW Chess Club — Official Website",
    category: "Web Design",
    year: "2026",
    achievement: null,
    description: null,
    bullets: [
      "Designed and published the official website for the AUW Chess Club using Canva",
      "Created sections for the club's mission, vision, and Executive Board",
      "Developed the “AUW Chess Library” section with chess books and online learning resources",
      "Created a “Club Gallery” section showcasing events, achievements, and milestones",
    ],
    tags: ["Canva", "Web Design", "2026"],
    url: "https://chessclub-auw2626.my.canva.site/",
    githubUrl: null,
    certificateUrl: null,
    hideGithub: true,
    hasInlineChess: true,
    image: "/assets/aistudio/image_c37418bf.png",
    featured: true,
  },
  {
    slug: "robitrail",
    title: "RobiTrail — Gamified Digital Exploration Platform",
    category: "bdapps Tech Quest 2026",
    year: "2026",
    achievement: "Champion - bdapps Tech Quest 2026: App Development Competition",
    description: null,
    bullets: [
      "A gamified digital exploration platform designed to promote digital literacy and encourage meaningful engagement with Robi's digital services",
      "Contributed to the development of interactive 3D environments featuring different regions of Bangladesh",
      "Collaborated with a multidisciplinary team (Team Torongo) as the Developer, contributing to the platform's development and implementation",
      "Achievement: Champion, bdapps Tech Quest: App Development Competition 2026",
    ],
    tags: ["React", "TypeScript", "Three.js", "Firebase", "Cloudflare", "Google AI Studio"],
    url: "https://robitrail.teamtorongo.workers.dev/",
    githubUrl: "https://github.com/AdriTa0-0/RobiTrail",
    certificateUrl: null,
    image: "/assets/aistudio/image_49e0bd68.png",
    featured: false,
  },
  {
    slug: "mission-m27",
    title: "Mission M27 — Interactive Space Exploration Platform",
    category: "NASA Space Apps Challenge",
    subtitle: "NASA Space Apps Challenge 2026",
    year: "2026",
    achievement: null,
    description: null,
    bullets: [
      "Developed an interactive space exploration platform integrating NASA data and scientific resources to make space research more accessible and engaging",
      "Integrated NASA resources and datasets, including DONKI, EPIC, LOLA, and CRaTER, to present space-related information and research",
      "Implemented an interactive interface featuring space exploration content, scientific discoveries, and historical NASA missions",
      "Collaborated with Team CREW-M27 on the platform's research, design, development, and testing",
    ],
    tags: ["React", "TypeScript", "Three.js", "NASA Open APIs"],
    url: "https://mission27-cosmic-explorer.lovable.app/",
    youtubeUrl: "https://www.youtube.com/watch?v=P_t6YZ8Xojw&t=3s",
    githubUrl: "https://github.com/AdriTa0-0/MISSION27-Cosmic-Explorer",
    certificateUrl: "/assets/aistudio/20__NASA_Space_Apps_Challenge_e8c7093b.jpeg",
    hasCertificateSlot: true,
    image: "/assets/aistudio/image_32a28b83.png",
    featured: false,
  },
];

export type ResearchPaper = {
  code: string;
  field: string;
  title: string;
  description: string;
  theme: "burgundy" | "indigo";
  githubUrl?: string;
};

export const research = {
  heading: "Research I'm working on",
  papers: [
    {
      code: "ARMEDXIS",
      field: "Academic database research project",
      title:
        "Design and Implementation of a Relational Database System for Cross-Provider Drug-Interaction and Allergy Checking in Clinical Prescriptions",
      description:
        "ARMEDXIS is a relational database system designed to improve medication safety by identifying potential drug–drug interactions and patient-specific allergies in clinical prescriptions. The system focuses on organizing medication and allergy records from multiple healthcare providers within a structured database, allowing prescribed medications to be cross-checked against known interactions and allergy information. By connecting these different types of clinical data, the project aims to support more informed prescription reviews and reduce the risk of medication-related complications.",
      theme: "burgundy",
      githubUrl: "https://github.com/ruchi-202/Armedxis",
    },
    {
      code: "XYREN",
      field: "Academic AI security research project",
      title:
        "Forensic Detection of Backdoor Attacks in Deep Learning-Based Medical Diagnosis: A Study on Chest X-Ray Classification",
      description:
        "XYREN explores the security and reliability of deep learning models used in AI-driven medical diagnosis, focusing specifically on chest X-ray classification. The research investigates backdoor attacks, in which maliciously manipulated training data can cause an AI model to produce incorrect predictions under specific conditions while appearing to function normally otherwise. Through a systematic literature review and forensic analysis of existing detection approaches, the study examines how these hidden vulnerabilities can be identified and how the trustworthiness of medical AI systems can be strengthened.",
      theme: "indigo",
    },
  ] as ResearchPaper[],
} as const;

export const experience = {
  heading: "Where I've Contributed",
  universityLabel: "UNIVERSITY ENGAGEMENT",
  groups: [
    {
      role: "Teaching Assistant",
      organization: "Asian University for Women",
      entries: [
        { label: "Intro to Computing & Programming", period: "Fall 2026 - Present" },
        { label: "Calculus I", period: "Spring 2026 – Spring 2026" },
        { label: "Computer Literacy", period: "Spring 2025 – Spring 2025" },
      ],
    },
    {
      role: "Student Assistant",
      organization: "AUW Entrance Examination",
      entries: [
        {
          label: "Assisted Instructors during the AUW Entrance Exam",
          period: "March’26, July’26, Oct’26",
        },
      ],
    },
    {
      role: "Research Assistant",
      organization: "Senior Thesis Research",
      entries: [
        {
          label:
            "Research topic: “Anthropogenic Traffic Noise Effects on Bird Species Richness and Residents’ Generational Memory of Birdsong: A Case Study from Urban Chattogram, Bangladesh”",
          period: "2027 - Present",
        },
      ],
    },
  ],
  beyondClassroom: {
    heading: "Beyond the Classroom",
    entries: [
      { label: "Executive Board at AUW HULT PRIZE as Secretary of Graphics", period: "2026 – Present" },
      { label: "Founder & President of AUW Chess Club", period: "2026 – Present" },
      { label: "Executive Board in AUW MUN club as Treasurer", period: "2026 – Present" },
      { label: "Google Women Techmakers Community", period: "May 2025 – Present" },
      { label: "General member at AUW Japanese Club", period: "May 2025 - Present" },
    ],
  },
} as const;

export type StickyNoteTodoItem = {
  id: string;
  label: string;
};

export const stickyNotes = {
  quoteTop: "If you sink to the bottom, don't come up without the PEARL.",
  todoHeading: "To-Do List (January 2027)",
  todos: [
    { id: "todo-typos", label: "Fix the typos in the portfolio designs" },
    { id: "todo-exp", label: "Sort out the blank space and date format in the Experience section" },
    { id: "todo-bugs", label: "Solve 4 coding bugs in a day" },
    { id: "todo-wishes", label: "Send New Year wishes" },
    { id: "todo-break", label: "Take a little break" },
  ] as StickyNoteTodoItem[],
  assignmentsHeading: "Assignments deadline",
  assignments: [
    { id: "assign-15", label: "15 January 27" },
    { id: "assign-26", label: "26 January 27" },
    { id: "assign-31", label: "31 January 27" },
  ] as StickyNoteTodoItem[],
  quoteBottom: "You have the spirit of never giving up.",
  booksHeading: "Books to Read",
  books: [
    { id: "book-atomic", label: "Atomic Habits, James Clear" },
    { id: "book-deep-work", label: "Deep Work, Cal Newport" },
    { id: "book-clean-code", label: "Clean Code, Robert C. Martin" },
    { id: "book-queens-gambit", label: "The Queen's Gambit, Walter Tevis" },
  ] as StickyNoteTodoItem[],
  quoteArt: "Every life is a work of art, and it becomes complete when all the pieces come together.",
  quoteStandTall: "Stop pitying yourself and say something to yourself so you can Stand Tall",
  quoteStandTallAttribution: "When Life Gives You Tangerines",
};

export type ExtracurricularItem = {
  id: string;
  title: string;
  role: string;
  year: string;
  certificateUrl: string | null;
  photoUrl: string | null;
  photoPosition?: string;
  tiltDeg?: number;
};

export const leadership = {
  heading: "Extracurricular Activities",
  hintPointer: "Hover over an activity to see the photo ✨",
  hintTouch: "Tap an activity to see the photo ✨",
  items: [
    {
      id: "auw-hult-prize",
      title: "AUW Hult Prize",
      role: "Volunteer",
      year: "2026",
      certificateUrl: "/assets/aistudio/14_Hult_Volunteer_ab775ff7.jpeg",
      photoUrl: "/assets/aistudio/image_bb789eb2.png",
      photoPosition: "object-[50%_22%]",
      tiltDeg: -2.2,
    },
    {
      id: "auw-intra-mun",
      title: "AUW Intra-MUN",
      role: "Volunteer",
      year: "2026",
      certificateUrl: "/assets/aistudio/11__Intra_MUN_Volunteer_5c74bf7c.jpeg",
      photoUrl: "/assets/aistudio/WhatsApp_Image_2026-12-31_at_7.37.53_AM_fb32163c.jpeg",
      photoPosition: "object-[50%_26%]",
      tiltDeg: 2.0,
    },
    {
      id: "auw-graphic-design-logo",
      title: "AUW Graphic Design Club Logo Making Competition",
      role: "Participant",
      year: "2026",
      certificateUrl: "/assets/aistudio/16_AUW_Graphics_Design_Club_LOGO_Making_f2c87402.png",
      photoUrl: null,
    },
    {
      id: "auw-japanese-festival",
      title: "AUW Japanese Festival",
      role: "Volunteer",
      year: "2025",
      certificateUrl: "/assets/aistudio/9_AUW_Japanese_Fest_14ccdec6.jpg",
      photoUrl: "/assets/aistudio/WhatsApp_Image_2026-12-31_at_7.40.26_AM_ad5af78e.jpeg",
      photoPosition: "object-[50%_28%]",
      tiltDeg: -1.8,
    },
    {
      id: "yunet-summit",
      title: "YUNet International Youth Upskill Summit",
      role: "Participant",
      year: "2025",
      certificateUrl: "/assets/aistudio/7_YUNet_International_Youth_Upskill_Summit_43f80f63.png",
      photoUrl: null,
    },
  ] as ExtracurricularItem[],
};

export type Achievement = {
  badge: string;
  detail: string;
  subtitle?: string;
  certificateUrl: string | null;
  photoUrl: string | null;
  photoPosition?: string;
};

export const achievements = {
  heading: "Some Things I'm Proud Of",
  subtitle: "Different moments, each one a reminder to keep showing up.",
  items: [
    {
      badge: "Champion",
      detail: "bdapps Tech Quest 2026: App Development Competition",
      subtitle: "An initiative by Robi Axiata PLC. and bdapps",
      certificateUrl: "/assets/aistudio/22_BDAPPS_APP_Development_Competition_4502531e.jpeg",
      photoUrl: "/assets/aistudio/image_bc1bb712.png",
      photoPosition: "object-center",
    },
    {
      badge: "1st Runner-Up",
      detail: "Tech for Her: AI Hackathon 2026",
      subtitle: "Organized by HerWILL and Machine Learning Bangladesh",
      certificateUrl: "/assets/aistudio/21_Tech_For_Her-AI_Hackathon_879d7360.png",
      photoUrl: "/assets/aistudio/image_eb4e4e53.png",
      photoPosition: "object-[50%_32%]",
    },
    {
      badge: "Finalist (Top 5)",
      detail: "Hult Prize AUW 2025",
      subtitle: "With a solution addressing social and environmental challenges",
      certificateUrl: "/assets/aistudio/3_Hult_Finalist_6456f7b3.jpeg",
      photoUrl: "/assets/aistudio/image_33a68a1a.png",
      photoPosition: "object-center",
    },
    {
      badge: "Chess Champion",
      detail: "Inter-House Chess Competition 2022",
      subtitle: "Organized by Chattogram Cantonment Public College",
      certificateUrl: "/assets/aistudio/C_Adrita_Chess_Cirtificate_257cc4fe.jpg",
      photoUrl: "/assets/aistudio/WhatsApp_Image_2026-12-31_at_7.41.36_AM_55014673.jpeg",
      photoPosition: "object-[50%_40%]",
    },
  ] as Achievement[],
};

export const visualCreationsHeading = "My Visual Creations";
export const visualCreationsSubtitle =
  "A collection of posters, logos, illustrations, and graphic design projects.";

export type VisualCreationShape = "oval" | "pill" | "circle";

export type VisualCreation = {
  id: string;
  title: string;
  description: string;
  image: string;
  shape: VisualCreationShape;
  row: 1 | 2;
};

export const visualCreations: VisualCreation[] = [
  {
    id: "fresh-flavours",
    title: "Fresh Flavours, Now Open",
    description:
      "A colourful food stall web banner with rich illustrations and clear opening hours",
    image: "/assets/aistudio/2_c0735611.png",
    shape: "pill",
    row: 1,
  },
  {
    id: "your-idea-global",
    title: "Your Idea Can Go Global",
    description:
      "An information-rich Hult Prize brochure that guides students through the competition journey, workshops and judging criteria",
    image: "/assets/aistudio/3_70c5d43a.png",
    shape: "oval",
    row: 1,
  },
  {
    id: "food-oclock",
    title: "It's Food O'Clock",
    description: "A social-media-inspired food collage with a cosy, editorial mood",
    image: "/assets/aistudio/4_44898e15.png",
    shape: "oval",
    row: 1,
  },
  {
    id: "checkmate-new-year",
    title: "A Checkmate-Worthy New Year",
    description: "A 2027 greeting poster, that blends holiday elements with a bold chess silhouette",
    image: "/assets/aistudio/5_4745adb3.png",
    shape: "oval",
    row: 1,
  },
  {
    id: "armedxis-logo",
    title: "ARMEDXIS — DBMS Project",
    description:
      "The official logo of ARMEDXIS, representing our database management system designed around drug interactions, allergy information, and safer healthcare data management",
    image: "/assets/aistudio/6_97618577.png",
    shape: "pill",
    row: 1,
  },
  {
    id: "xyren-logo",
    title: "XYREN — AI Research Project",
    description:
      "The official logo of XYREN, representing our research into deep learning, chest X-ray classification, and forensic detection of backdoor vulnerabilities in AI-driven medical diagnosis",
    image: "/assets/aistudio/7_da7d1cb3.png",
    shape: "pill",
    row: 1,
  },
  {
    id: "log-off-show-up",
    title: "Log Off, Show Up",
    description:
      "A playful town hall meeting banner using pixel art and an offline-dinosaur theme to imagine an internet-free world",
    image: "/assets/aistudio/8_b3dbd098.png",
    shape: "pill",
    row: 1,
  },
  {
    id: "opportuni-logo",
    title: "OpportUni: Where Opportunity Meets University",
    description:
      "A logo combining a graduate figure, an open book and the AUW emblem to express access to education and brighter futures",
    image: "/assets/aistudio/9_c67b0382.png",
    shape: "oval",
    row: 1,
  },
  {
    id: "new-year-impact",
    title: "New Year of Impact",
    description: "A vibrant Hult Prize New Year poster with layered numerals and fireworks",
    image: "/assets/aistudio/10_d2aeff23.png",
    shape: "oval",
    row: 2,
  },
  {
    id: "think-plan-play",
    title: "Think. Plan. Play",
    description:
      "A launch poster for International Chess Day and the AUW Chess Club, using striking photography and clear event details",
    image: "/assets/aistudio/11_16a1b6a5.png",
    shape: "oval",
    row: 2,
  },
  {
    id: "auw-chess-logo",
    title: "AUW Chess Club Logo",
    description:
      "A chess piece crowned with the AUW emblem, connecting the club with its university identity",
    image: "/assets/aistudio/12_8c0d9dad.png",
    shape: "oval",
    row: 2,
  },
  {
    id: "auw-chess-certificate",
    title: "AUW Chess Club Certificate",
    description:
      "A reusable appreciation certificate for the AUW Chess Club, with an elegant layout and chess-themed accents",
    image: "/assets/aistudio/13_a8f30029.png",
    shape: "oval",
    row: 2,
  },
  {
    id: "hult-sticker-floral",
    title: "A Sticker for Hult Prize AUW",
    description:
      "A soft, floral logo concept using cherry blossoms and deep plum type to suggest growth and fresh ideas",
    image: "/assets/aistudio/14_6b6699b8.png",
    shape: "circle",
    row: 2,
  },
  {
    id: "hult-sticker-plum",
    title: "A Sticker for Hult Prize AUW",
    description:
      "A clean circular emblem bringing the partner marks together in an elegant plum and white palette",
    image: "/assets/aistudio/15_df6ac7d8.png",
    shape: "circle",
    row: 2,
  },
  {
    id: "sweeten-the-season",
    title: "Sweeten the Season",
    description: "A warm promotional poster for a flower vanilla cake with a Christmas discount",
    image: "/assets/aistudio/16_fcd45df8.png",
    shape: "oval",
    row: 2,
  },
  {
    id: "book-your-flight",
    title: "Book Your Flight",
    description: "A promotional travel banner that makes booking a first flight feel simple and exciting",
    image: "/assets/aistudio/17_b856251d.png",
    shape: "pill",
    row: 2,
  },
];

export type TravelDestination = {
  name: string;
  lat: number;
  lon: number;
};

export const travelDestinations: TravelDestination[] = [
  { name: "Switzerland", lat: 46.8182, lon: 8.2275 },
  { name: "France", lat: 46.6034, lon: 2.2137 },
  { name: "Germany", lat: 51.1657, lon: 10.4515 },
  { name: "Italy", lat: 43.1, lon: 12.6 },
  { name: "Vatican City", lat: 41.9029, lon: 12.4534 },
  { name: "Thailand", lat: 13.7563, lon: 100.5018 },
  { name: "Malaysia", lat: 3.139, lon: 101.6869 },
  { name: "Singapore", lat: 1.3521, lon: 103.8198 },
];

export const interests = {
  heading: "Outside my little world of code",
  items: ["Playing Chess", "Traveling", "Creativity"],
} as const;

export const contact = {
  heading: "Let's make something fun.",
  description:
    "Have a project, opportunity, event idea, or simply a good book recommendation? My inbox is open.",
};

export const footerLine = "Built with curiosity & creativity.";
