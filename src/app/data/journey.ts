import { JourneyItem } from '../core/models/profile.model';

export const JOURNEY_DATA: JourneyItem[] = [
  {
    id: 'rupp-ite',
    period: 'Current — University Studies',
    title: 'B.Eng. in Information Technology Engineering (Student)',
    organization: 'Royal University of Phnom Penh (RUPP)',
    location: 'Phnom Penh, Cambodia',
    type: 'Education',
    description:
      'Studying Information Technology Engineering, building a strong foundation in programming, software engineering principles, databases, and web technologies.',
    highlights: [
      'Coursework in object-oriented programming, data structures, and software design',
      'Applying classroom concepts directly into practical web and TypeScript projects',
    ],
  },
  {
    id: 'web-dev-practice',
    period: '2025 — Present',
    title: 'Independent & Academic Web Development',
    organization: 'Self-Directed Learning & Project Building',
    location: 'Phnom Penh, Cambodia',
    type: 'Development',
    description:
      'Focused on building real-world web applications with Angular, TypeScript, and Tailwind CSS while exploring backend development with NestJS, Node.js, and Supabase.',
    highlights: [
      'Developing weOrder — a web-based order management system for social sellers',
      'Built Mini POS System in TypeScript to strengthen OOP and business logic skills',
      'Created multiple Angular projects practicing standalone components and clean UI design',
    ],
  },
  {
    id: 'next-chapter',
    period: 'Looking Ahead',
    title: 'Seeking Web Developer Internship / Junior Role',
    organization: 'Open to Engineering Teams & Collaboration',
    type: 'Goal',
    description:
      'Ready to join a collaborative development team as a Web Developer intern or junior developer to contribute clean frontend code, learn from senior engineers, and grow in production environments.',
    highlights: [
      'Interested in frontend engineering with Angular & TypeScript and full-stack web apps',
      'Motivated to write maintainable code, accept feedback, and deliver user-focused features',
    ],
  },
];
