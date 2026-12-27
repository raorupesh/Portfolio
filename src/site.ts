export const site = {
  title: 'Rupeshwar Rao | Software Engineer',
  brand: 'rupeshwar',
  brandSuffix: '.com',
  name: 'Rupeshwar Rao',
  role: 'Software Engineer',
  location: 'Seattle, WA',
  timeZone: 'America/Los_Angeles',
  focus: ['Go', 'C#', 'Python', 'C++20', 'TypeScript'],
  availability: ['Backend systems', 'Observability', 'Developer tools'],
  headline: 'I build backend systems and tools for investigating failures.',
  intro:
    'At ZS Associates, I built microservices supporting 500K+ daily transactions and cut API latency by 40%. Explore five demos that show how I approach reliability and developer tooling.',
  aboutTitle: 'From production APIs to developer tools',
  aboutOne:
    'At ZS Associates, I worked across API performance, microservices and Azure DevOps pipelines. Automating deployments cut release time by 40%.',
  aboutTwo:
    'At Seattle University Events, I replaced more than six hours of weekly manual reporting with dashboards built for the teams using them.',
  aboutThree:
    'My current projects explore how to keep a checkout safe under retries, trace a service failure and find the exact line of code that needs attention.',
  email: 'rupesh.inquiries@gmail.com',
  openToWork: true,
  responseTime: 'usually replies within 24h',
  resumeUrl: '/Rupeshwar-Rao-Resume.pdf',
  calendlyUrl: '',
  github: 'https://github.com/raorupesh',
  linkedin: 'https://www.linkedin.com/in/raorupeshwar',
  linkedinRecommendations: 'https://www.linkedin.com/in/raorupeshwar/details/recommendations/',
  projectsLabel: 'Selected work.',
  projectsNote: 'Try a checkout retry, replay an incident, compare two Python reports or search a C++ source tree. Each demo includes the engineering decisions behind it.',
  certifications: [] as string[],
  projectUrls: {
    pyAudit: '/pyaudit/',
    causeway: '/causeway/',
    dropline: '/dropline/',
    tollgate: '/tollgate/',
    codeScope: '/codescope/',
    remorph: 'https://github.com/raorupesh/Remorph',
    mean: 'https://github.com/raorupesh/Mean_Blogging_Platform',
    echoJournal: 'https://github.com/raorupesh/EchoJournal-Mood-Booster',
    secureOnboard: 'https://github.com/raorupesh/SecureOnboard',
  },

  nav: {
    links: [
      'About',
      'Skills',
      'Projects',
      'Experience',
      'Education',
      'Publications',
      'Testimonials',
      'Contact',
    ],
    ariaLabel: 'Section navigation',
  },

  theme: {
    dark: 'Dark',
    light: 'Light',
    ariaLabel: 'Theme toggle',
  },

  status: {
    open: 'Open to new opportunities',
    closed: 'Focused on current work',
    openAria: 'Available for new opportunities',
    closedAria: 'Currently focused on work',
    localSuffix: 'local',
  },

  hero: {
    terminalTitle: 'status',
    terminalFields: {
      name: 'name',
      role: 'role',
      location: 'location',
      focus: 'focus',
      status: 'status',
      replyTime: 'reply time',
      contact: 'contact',
    },
    statusAvailable: 'available for new roles',
    statusBusy: 'heads down, currently building',
    actions: {
      hireMe: 'Get in touch',
      viewResume: 'View resume',
      bookCall: 'Book a call',
      viewWork: 'Explore demos',
    },
  },

  sections: {
    about: {
      label: '01 \u00b7 About',
      heading: 'Engineering in production.',
      note: 'How I work across the API, deployment pipeline and user interface.',
      panels: [
        {
          title: 'What I optimize for',
          text: 'Readable code, reliable delivery, and interfaces that make the product easier to use.',
        },
        {
          title: 'Current focus',
          text: 'Tracing distributed requests, recovering from partial failures and improving code search.',
        },
        {
          title: 'Working style',
          text: 'Small iterations, direct feedback loops, and stable releases over flashy but fragile output.',
        },
      ],
    },
    skills: {
      label: '02 \u00b7 Skills',
      heading: 'Core technologies and strengths.',
      note: 'A compact view of the stack I use across product, platform, and AI work.',
    },
    projects: {
      label: '03 \u00b7 Projects',
      openProject: 'Open project',
    },
    experience: {
      label: '04 \u00b7 Experience',
      heading: 'Delivery across product and backend work.',
      note: 'A condensed timeline of the environments and responsibilities I have worked in.',
    },
    education: {
      label: '05 \u00b7 Education',
      heading: 'Formal education and leadership.',
      note: 'Academic background that supports the technical and communication side of the work.',
      notesPanel: {
        title: 'Leadership notes',
        paragraphs: [
          'I have worked best in environments where I can own execution, communicate tradeoffs clearly, and help the team stay aligned on outcomes.',
          'The same pattern shows up in my project work: keep the surface simple, reduce avoidable complexity, and leave the codebase easier to maintain than I found it.',
        ],
      },
    },
    publications: {
      label: '06 \u00b7 Publications',
      heading: 'Research and published work.',
      note: 'Peer-reviewed publications in applied science and engineering.',
      viewPaper: 'View paper',
    },
    testimonials: {
      label: '07 \u00b7 Testimonials',
      heading: 'What collaborators say.',
      note: 'Short excerpts only. The full set can be viewed on LinkedIn.',
      viewMore: 'View more on LinkedIn',
    },
    contact: {
      label: '08 \u00b7 Contact',
      heading: 'Let\u2019s talk about a role, a product, or a collaboration.',
      note: 'If you need a builder who cares about both the interface and the implementation, email is the fastest way to reach me.',
      links: {
        github: 'GitHub',
        linkedin: 'LinkedIn',
        top: 'Top',
      },
    },
  },

  footer: {
    tagline: '',
  },
}
