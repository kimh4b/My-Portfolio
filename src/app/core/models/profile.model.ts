export interface JourneyItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  location?: string;
  type: 'Education' | 'Development' | 'Goal';
  description: string;
  highlights: string[];
}

export interface ProfileInfo {
  fullName: string;
  monogram: string;
  role: string;
  availabilityText: string;
  university: string;
  degree: string;
  location: string;
  portraitUrl: string;
  emailPlaceholder: string;
  githubPlaceholderUrl: string;
  githubHandlePlaceholder: string;
  linkedinPlaceholderUrl: string;
  linkedinHandlePlaceholder: string;
}
