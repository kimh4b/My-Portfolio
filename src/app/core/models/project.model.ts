export type ProjectCategory = 'Web Application' | 'Frontend Architecture' | 'TypeScript & OOP';

export type ProjectStatus = 'In Development' | 'Learning Project' | 'Completed Practice';

export interface ProjectChallenge {
  challenge: string;
  solution: string;
}

export interface ProjectScreenshot {
  title: string;
  caption: string;
  imageUrl?: string;
  mockupType: 'dashboard' | 'console' | 'components';
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  shortDescription: string;
  overview: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  timeframe: string;
  technologies: string[];
  thumbnailUrl?: string;
  mockupType: 'dashboard' | 'console' | 'components';
  problemStatement: string;
  objectives: string[];
  features: string[];
  challengesAndSolutions: ProjectChallenge[];
  screenshots: ProjectScreenshot[];
  githubUrl?: string;
  githubPlaceholderNote: string;
  liveDemoUrl?: string;
}
