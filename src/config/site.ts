export const site = {
  name: 'Rupeshwar Rao',
  role: 'Software Engineer',
  title: 'Rupeshwar Rao | Software Engineer',
  description:
    'Software engineer building backend systems, observability tools and developer tooling. Explore interactive case studies in Go, C#, C++ and Python.',
  location: 'Seattle, WA',
  availability: 'Open to roles',
  email: 'rupesh.inquiries@gmail.com',
  resume: '/Rupeshwar-Rao-Resume.pdf',
  social: {
    github: 'https://github.com/raorupesh',
    linkedin: 'https://www.linkedin.com/in/raorupeshwar',
    recommendations: 'https://www.linkedin.com/in/raorupeshwar/details/recommendations/',
  },
  knowsAbout: ['Distributed systems', 'Observability', 'OpenTelemetry', 'Go', 'C#', 'Python', 'C++'],
} as const;

export const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Experience', href: '/#experience' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;
