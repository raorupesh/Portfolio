import { site } from './site'

export type Project = {
  name: string
  icon: string
  category: string
  description: string
  impact: string
  tags: string[]
  href: string
}

export type Experience = {
  role: string
  company: string
  location: string
  period: string
  summary: string
  points: string[]
}

export type Publication = {
  title: string
  journal: string
  authors: string
  url: string
}

export type Testimonial = {
  quote: string
  person: string
  role: string
}

export const projects: Project[] = [
  {
    icon: '/project-icons/tollgate.png',
    name: 'Tollgate: OpenTelemetry Trace Gateway',
    category: 'Observability',
    description:
      'A Go gateway that catches late errors, redacts sensitive fields and controls traffic during backend outages. Explore the pipeline, benchmarks and 90-second demo.',
    impact: 'Kept all 716 error traces and 70 of 716 healthy traces in a controlled test',
    tags: ['Go', 'OpenTelemetry', 'gRPC', 'Prometheus', 'Docker'],
    href: site.projectUrls.tollgate,
  },
  {
    icon: '/project-icons/dropline.png',
    name: 'Dropline: Flash Sale Checkout',
    category: 'Distributed Systems',
    description:
      'A waiting room, timed inventory holds and checkout that recovers from lost replies. Includes a 90-second demo and a four-page engineering case study.',
    impact: '50 checkout retries produced zero duplicate simulated charges',
    tags: ['C#', '.NET 10', 'PostgreSQL', 'Redis', 'OpenTelemetry'],
    href: site.projectUrls.dropline,
  },
  {
    icon: '/project-icons/codescope.png',
    name: 'CodeScope: Code Search Server',
    category: 'Systems + Search',
    description:
      'Search a snapshot of the C++ server in your browser. See how trigram indexing shrinks the candidate set before literal matching.',
    impact: 'Try a two-character query to trigger a full scan',
    tags: ['C++20', 'CMake', 'REST API', 'Docker'],
    href: site.projectUrls.codeScope,
  },
  {
    icon: '/project-icons/causeway.png',
    name: 'Causeway: Root Cause Analyzer',
    category: 'Observability + ML',
    description:
      'Replay a recorded synthetic incident minute by minute. Inspect latency and health as the disruption spreads from a database pool to four downstream services.',
    impact: 'Explore how Causeway ranks a likely source',
    tags: ['Python', 'FastAPI', 'OpenTelemetry', 'React', 'D3.js'],
    href: site.projectUrls.causeway,
  },
  {
    icon: '/project-icons/pyaudit.png',
    name: 'PyAudit: Python Code Quality',
    category: 'Developer Tools',
    description:
      'Compare two audit reports for the same shopping cart function. Select a finding to highlight its source line and see how a refactor changes the score.',
    impact: 'Five lint findings cleared on the included fixture',
    tags: ['Python', 'Flask', 'Pylint', 'Radon'],
    href: site.projectUrls.pyAudit,
  },
  {
    icon: '/project-icons/remorph.png',
    name: 'Remorph: AI Code Refactoring Tool',
    category: 'AI Tooling + Backend',
    description:
      'Paste or upload code and get a Gemini-powered refactor with a line-by-line diff view for exactly what changed.',
    impact: 'Supports 9 programming languages',
    tags: ['Node.js', 'Express.js', 'Gemini API', 'Vite'],
    href: site.projectUrls.remorph,
  },
  {
    icon: '/project-icons/mean.png',
    name: 'Mean: Medium-like Blogging Platform',
    category: 'Full-Stack App',
    description:
      'A blogging platform with auth, scheduling, image uploads, bookmarks, and self-documented API routes.',
    impact: 'Shipped solo, end-to-end from schema to UI',
    tags: ['Next.js', 'PostgreSQL', 'Drizzle ORM', 'TailwindCSS'],
    href: site.projectUrls.mean,
  },
  {
    icon: '/project-icons/echojournal.png',
    name: 'EchoJournal: Mood Tracking SaaS',
    category: 'SaaS + Mobile-Web',
    description:
      'A journaling app for logging moods, tracking patterns, and reflecting on mental well-being over time.',
    impact: 'Explore mood history and generated reflections',
    tags: ['Angular', 'Node.js', 'MongoDB', 'Mongoose'],
    href: site.projectUrls.echoJournal,
  },
  {
    icon: '/project-icons/secureonboard.png',
    name: 'SecureOnboard: Access Control Lab',
    category: 'Security + Auth',
    description:
      'A local training project that contrasts access policies for synthetic accounts and demonstrates why a server must verify ownership.',
    impact: 'Includes a separate protected implementation',
    tags: ['JavaScript', 'JWT', 'Node.js', 'Express.js'],
    href: site.projectUrls.secureOnboard,
  },
]
export const experience: Experience[] = [
  {
    role: 'Web Developer',
    company: 'Seattle University Events',
    location: 'United States',
    period: 'Jun 2025 - Jun 2026',
    summary:
      'Built real-time dashboards and analytics tools that gave stakeholders continuous operational visibility.',
    points: [
      'Built real-time tracking and reporting dashboards eliminating 6+ hours/week of manual reporting.',
      'Implemented WCAG 2.1 AA standards across university web properties for accessibility compliance.',
      'Partnered with stakeholders to deliver automated reporting solutions using Python and JavaScript.',
      'Coordinated with Facilities, IT, and admin teams across planning, development, and deployment.',
    ],
  },
  {
    role: 'Enterprise Application Developer â†’ Application Engineer',
    company: 'ZS Associates',
    location: 'India',
    period: 'Dec 2021 - Aug 2024',
    summary:
      'Delivered enterprise-scale microservices, API optimization, and CI/CD pipelines across a 30-month tenure.',
    points: [
      'Reduced API latency by 40% and built microservices supporting 500K+ daily transactions.',
      'Built Azure DevOps CI/CD pipelines that cut deployment time by 40% and improved release efficiency.',
      'Developed a financial tracking tool used across all regions with zero production issues.',
      'Built an Azure chatbot implementation and enhanced security across enterprise applications.',
      'Improved system throughput by 30% through production metrics analysis and targeted optimizations.',
      'Supported UAT, defect triage, and production deployments across four cross-functional teams.',
    ],
  },
]

export const publications: Publication[] = [
  {
    title: 'Agricultural Based Decisions: AGRODEC Web Application',
    journal: 'Applied Science & Engineering Technology (IJRASET), Vol 10, Issue VI, June 2022',
    authors: '',
    url: 'https://doi.org/10.22214/ijraset.2022.45030',
  },
  {
    title: 'Smart Parking System using Machine Learning and Internet of Things',
    journal: 'Applied Science & Engineering Technology (IJRASET), Vol 9, Issue I, January 2021',
    authors: '',
    url: 'https://www.ijraset.com/fileserve.php?FID=32904',
  },
]
export const education = [
  {
    degree: 'Master of Science in Computer Science',
    school: 'Seattle University',
    honors: ['Spirit of CS Award recipient', 'Graduate Representative, ACES'],
  },
  {
    degree: 'Bachelor of Technology in Computer Science',
    school: 'MIT Art, Design and Technology University',
    honors: [
      'Best Outgoing Boy, Computer Science Department',
      'President, ACES Club',
      'Chief Student Coordinator, Human Library',
    ],
  },
]

export const skillCategories = [
  {
    name: 'Languages',
    icon: 'code',
    items: ['Go', 'C#', 'Python', 'C++20', 'TypeScript', 'SQL'],
    accent: 'var(--accent)',
  },
  {
    name: 'Frontend',
    icon: 'layout',
    items: ['React', 'Next.js', 'Angular', 'Flutter', 'TailwindCSS', 'HTML/CSS'],
    accent: 'var(--accent-blue)',
  },
  {
    name: 'Backend',
    icon: 'server',
    items: ['ASP.NET Core', 'FastAPI', 'Node.js', 'gRPC', 'OpenTelemetry'],
    accent: 'var(--accent-warm)',
  },
  {
    name: 'Data & Storage',
    icon: 'database',
    items: ['PostgreSQL', 'Redis', 'SQLite', 'MongoDB', 'Firebase'],
    accent: 'var(--accent-strong)',
  },
  {
    name: 'Cloud & DevOps',
    icon: 'cloud',
    items: ['Azure DevOps', 'AWS', 'Docker', 'CI/CD', 'Git'],
    accent: 'var(--text-faint)',
  },
  {
    name: 'AI / ML',
    icon: 'brain',
    items: ['Machine Learning', 'NLP', 'Gemini API', 'System Design'],
    accent: 'var(--accent)',
  },
]

export const testimonials: Testimonial[] = [
  {
    quote:
      'Great leader with excellent organizational and managerial ability. He leads with confidence and helps others stay motivated on outcomes.',
    person: 'Senior Reporting Manager',
    role: 'Enterprise Manager',
  },
  {
    quote:
      'Strong leadership and communication skills with solid knowledge across technologies. Honest, hardworking, and a great team player.',
    person: 'Senior Colleague',
    role: 'Project Lead',
  },
  {
    quote:
      'Rupeshwar shows the kind of reliability that hiring teams value immediately. Responsive, attentive, and able to carry responsibility independently.',
    person: 'Team Member',
    role: 'Engineering Peer',
  },
]

export const stats = [
  { label: 'Daily transactions', value: '500K+' },
  { label: 'Lower API latency', value: '40%' },
  { label: 'Years active', value: '3+' },
  { label: 'Project demos', value: '5' },
]
