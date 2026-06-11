export interface Showcase {
  id: string;
  title: string;
  description: string;
  tags: string[];
  industry: string;
  outcome: string;
  link?: string;
  coverImage?: string;
  techStack: string[];
  authorName: string;
  authorMemberId?: string;
  createdAt: string;
  isPublic: boolean;
}

export interface ShowcaseFormData {
  title: string;
  description: string;
  tags: string;
  industry: string;
  outcome: string;
  link?: string;
  coverImage?: string;
  techStack: string;
  authorName: string;
  authorMemberId?: string;
}
