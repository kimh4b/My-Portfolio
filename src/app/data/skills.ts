import { SkillItem } from '../core/models/skill.model';

export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Frontend',
    description: 'Semantic markup, accessible document structure, and clean forms.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'Frontend',
    description: 'Responsive layouts, Flexbox, Grid, transitions, and custom styling.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    description: 'Modern ES6+ syntax, DOM manipulation, and asynchronous flows.',
    logoUrl:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Frontend',
    description: 'Strongly typed interfaces, OOP patterns, and maintainable codebases.',
    logoUrl:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Frontend',
    description: 'Utility-first styling for consistent, scalable dark interfaces.',
    logoUrl:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg',
  },
  {
    id: 'angular',
    name: 'Angular',
    category: 'Frontend',
    description: 'Standalone components, signals, routing, and reactive forms.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angular/angular-original.svg',
  },
  {
    id: 'nestjs',
    name: 'NestJS',
    category: 'Backend',
    description: 'Modular server-side TypeScript architecture and REST APIs.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nestjs/nestjs-original.svg',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend',
    description: 'JavaScript runtime environment for backend services and tooling.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg',
  },
  {
    id: 'git',
    name: 'Git',
    category: 'Tools & Workflow',
    description: 'Version control, branching workflows, and clean commit history.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Tools & Workflow',
    description: 'Repository hosting, collaboration, and project tracking.',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg',
    invertOnDark: true,
  },
];
