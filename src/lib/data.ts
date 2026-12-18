/**
 * All portfolio content lives here. Edit this file to update the site;
 * the components only read from it.
 */

export const profile = {
  name: "Vaishnavi Pujari",
  handle: "vaishnavi",
  role: "Software Developer",
  headline: "I build APIs, full-stack apps and the tests that keep them honest.",
  summary:
    "Software developer experienced in building REST APIs and full-stack applications with MERN, JavaScript/TypeScript and Java. I've built and deployed projects with JWT authentication, file processing, database integration and cloud deployments, and I'm comfortable with API testing, Cypress automation, Git workflows and AI-assisted development.",
  location: "Pune, Maharashtra, India",
  timezone: "Asia/Kolkata",
  tzLabel: "IST · UTC+5:30",
  availability: "Open to full-time SDE roles",
  focus: "Backend APIs · Full-stack · LLM apps",
  email: "vaishnavipujari2712@gmail.com",
  resume: "/Vaishnavi_Pujari_Resume.pdf",
  githubUser: "VaishnaviPujari04",
  /** Repos left out of the live GitHub section. */
  hiddenRepos: ["Mess-Management-System"],
  links: {
    github: "https://github.com/VaishnaviPujari04",
    linkedin: "https://www.linkedin.com/in/vaishnavi-pujari-35b792228/",
  },
} as const;

export const nav = [
  { id: "work", label: "work" },
  { id: "experience", label: "experience" },
  { id: "stack", label: "stack" },
  { id: "github", label: "github" },
  { id: "blog", label: "blog" },
  { id: "contact", label: "contact" },
] as const;

export type Experience = {
  role: string;
  company: string;
  place?: string;
  period: string;
  current?: boolean;
  points: string[];
  tags: string[];
};

export const experience: Experience[] = [
  {
    role: "Software Developer",
    company: "EzyEV Technologies Pvt. Ltd.",
    place: "Pune",
    period: "Sep 2026 — Present",
    current: true,
    points: [
      "Build and test backend APIs and microservices in TypeScript and Node.js; contribute to EV platform features and payment workflows.",
      "Support React Native / Expo mobile apps and work with IoT data technologies including Kafka, MQTT and Supabase.",
      "Contribute to database design and DevOps workflows with PostgreSQL/TimescaleDB, GitHub, Docker and AWS EC2; develop Cypress end-to-end tests for the console.",
    ],
    tags: ["TypeScript", "Node.js", "React Native", "Kafka", "MQTT", "PostgreSQL", "Docker", "Cypress"],
  },
  {
    role: "Revenue Optimization Analyst (Intern)",
    company: "IDeaS — a SAS Company",
    place: "Pune",
    period: "Jan 2026 — Jun 2026",
    points: [
      "Resolved 80+ client data cases per sprint by tracing discrepancies in SAS revenue reports, cutting estimated resolution time by 15%.",
      "Automated repetitive reporting with Advanced Excel and VBA macros, replacing manual spreadsheet steps with a repeatable workflow.",
    ],
    tags: ["SAS", "Data analysis", "Excel", "VBA"],
  },
  {
    role: "Software Developer",
    company: "Independent projects",
    period: "Jan 2025 — Present",
    points: [
      "Designed and deployed full-stack applications with React, Node.js and MongoDB, owning architecture, API development and production deployment.",
      "Integrated LLM features and RAG workflows; implemented authentication, database design and request controls.",
    ],
    tags: ["React", "Node.js", "MongoDB", "LLMs", "RAG"],
  },
  {
    role: "Web Developer (Intern)",
    company: "Microdynamic Software Pvt. Ltd.",
    place: "Pune",
    period: "Jul — Aug 2022",
    points: [
      "Completed a 6-week program in HTML5, CSS3, JavaScript and backend fundamentals; built mini front-end projects and applied mentor feedback.",
    ],
    tags: ["HTML", "CSS", "JavaScript"],
  },
];

export type ProjectCategory = "ai" | "fullstack" | "tools";

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  category: ProjectCategory[];
  repo: string;
  live?: string;
  image?: string;
  /** Short lines for the terminal-style preview when there is no screenshot. */
  preview?: string[];
  year: string;
};

export const projects: Project[] = [
  {
    slug: "resumeradar",
    name: "ResumeRadar",
    tagline: "AI resume analyzer",
    description:
      "AI career toolkit on Llama 3.3: résumé-to-JD match score and keyword gaps, ATS simulator, cover letters, résumé rewriter, interview prep and two-résumé comparison. PDF/DOCX parsing, job-URL scraping, shareable reports, an application tracker and a 94-test Cypress E2E suite.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Groq AI", "JWT", "Cypress", "Tailwind CSS"],
    category: ["ai", "fullstack"],
    repo: "https://github.com/VaishnaviPujari04/ResumeRadar",
    live: "https://resume-radar-h531.vercel.app/",
    image: "/projects/resumeradar.png",
    year: "2026",
  },
  {
    slug: "rag-chatbot",
    name: "RAG Chatbot",
    tagline: "Chat with your documents",
    description:
      "Document Q&A for PDFs: chunking, semantic embeddings and ChromaDB retrieval, served through a FastAPI REST API with Groq Llama 3.1 responses.",
    stack: ["Python", "FastAPI", "ChromaDB", "Sentence-Transformers", "Groq AI"],
    category: ["ai"],
    repo: "https://github.com/VaishnaviPujari04/RAG_Chatbot/",
    preview: [
      "$ curl -X POST /chat -d '{\"question\": \"What is the refund policy?\"}'",
      "→ embedding query (all-MiniLM-L6-v2)",
      "→ chromadb: top 3 chunks retrieved",
      "→ groq: llama-3.1-8b-instant, temperature 0",
      "200 OK  { answer, sources[3] }",
    ],
    year: "2026",
  },
  {
    slug: "gitpulse",
    name: "GitPulse",
    tagline: "GitHub profile visualizer",
    description:
      "GitHub analytics dashboard with repository insights, language-distribution charts and a Dev Persona scoring algorithm. Deployed on Vercel.",
    stack: ["React", "Vite", "Tailwind CSS", "Recharts", "GitHub REST API"],
    category: ["fullstack", "tools"],
    repo: "https://github.com/VaishnaviPujari04/GitPulse",
    live: "https://git-pulse-eta.vercel.app/",
    image: "/projects/gitpulse.png",
    year: "2025",
  },
  {
    slug: "job-post-analyzer",
    name: "Job Post Analyzer",
    tagline: "Chrome extension",
    description:
      "Manifest V3 extension (React, Vite, Groq Llama 3.3 70B) that reads the job post in your current tab and returns role details, salary as stated, key skills, red and green flags and a plain-language summary. Bring-your-own-key, no backend.",
    stack: ["React", "Vite", "Chrome MV3", "Groq AI"],
    category: ["ai", "tools"],
    repo: "https://github.com/VaishnaviPujari04/job-post-analyzer-extension",
    preview: [
      "chrome-extension://job-post-analyzer",
      "› role_title      Software Engineer I",
      "› salary_range    Not disclosed",
      "› key_skills      React · Node.js · SQL · AWS",
      "› green_flags     mentorship · defined stack",
    ],
    year: "2026",
  },
];

/** Smaller repos shown as a compact list under the featured projects. */
export const moreRepos = [
  {
    name: "Weather Forecast",
    note: "JavaScript · OpenWeatherMap API",
    href: "https://weather-forecast-webapp-theta.vercel.app",
  },
  {
    name: "Meme Generator",
    note: "React · image & video upload",
    href: "https://meme-generator-omega-eight.vercel.app",
  },
];

export const skillGroups = [
  { label: "Languages", items: ["Python", "Java", "JavaScript (ES6+)", "TypeScript", "SQL", "HTML", "CSS3"] },
  { label: "Backend", items: ["Node.js", "Express.js", "FastAPI", "REST APIs", "JWT", "Postman"] },
  { label: "Frontend", items: ["React.js", "React Native / Expo", "Vite", "Tailwind CSS"] },
  { label: "Databases", items: ["MongoDB", "MySQL", "PostgreSQL", "Supabase", "ChromaDB"] },
  { label: "Cloud & DevOps", items: ["AWS EC2", "Docker", "GitHub Actions"] },
  { label: "Tools", items: ["Git", "GitHub", "Cypress", "Kafka", "MQTT", "Groq API"] },
] as const;

/**
 * Self-assessed comfort per area, 0–100, drawn as the radar chart.
 * These are starting values: adjust them to match how you'd rate yourself.
 */
export const skillRadar = [
  { area: "Backend & APIs", value: 85 },
  { area: "Frontend", value: 78 },
  { area: "Databases", value: 75 },
  { area: "AI / LLM apps", value: 74 },
  { area: "Testing & QA", value: 72 },
  { area: "Cloud & DevOps", value: 58 },
];

export const stats = [
  { value: 80, suffix: "+", label: "client data cases resolved per sprint at IDeaS" },
  { value: 15, suffix: "%", label: "faster estimated case resolution" },
  { value: 4, suffix: "", label: "featured projects built end to end" },
  { value: 3, suffix: "", label: "companies: EzyEV, IDeaS (SAS), Microdynamic" },
];

export const education = [
  {
    degree: "B.Tech, Computer Engineering",
    school: "Rajarambapu Institute of Technology, Sangli",
    period: "2023 — 2026",
  },
  {
    degree: "Diploma, Computer Engineering",
    school: "Government Residence Women Polytechnic, Tasgaon",
    period: "2020 — 2023",
  },
];

export const achievements = [
  { title: "Zonal Women's Chess Winner", kind: "Sport", icon: "trophy" },
  { title: "RIT Hackathon Participant", kind: "Engineering", icon: "code" },
  { title: "Poster Presentation Runner-up", kind: "Research", icon: "medal" },
  { title: "NSS Volunteer", kind: "Community", icon: "heart" },
] as const;
