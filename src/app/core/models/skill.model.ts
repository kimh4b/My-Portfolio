export type TechId =
  | 'angular'
  | 'typescript'
  | 'javascript'
  | 'html5'
  | 'css3'
  | 'tailwind'
  | 'nestjs'
  | 'nodejs'
  | 'git'
  | 'github';

export interface SkillItem {
  id: TechId;
  name: string;
  category: 'Frontend' | 'Backend' | 'Tools & Workflow';
  description: string;
  logoUrl: string;
  invertOnDark?: boolean;
}
