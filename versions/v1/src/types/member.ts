export type MeetupStatus = "yes" | "maybe" | "no";

export interface MemberProject {
  name: string;
  desc: string;
  link?: string;
}

export interface MemberContact {
  wechat?: string;
  email?: string;
  phone?: string;
  github?: string;
}

export interface Member {
  id: string;
  name: string;
  avatar?: string;
  title: string;
  location: string;
  org: string;
  research: string;
  skills: string[];
  projects: MemberProject[];
  advantages: string;
  needs: string;
  contact: MemberContact;
  meetupStatus: MeetupStatus;
  createdAt: string;
  isPublic: boolean;
}

export interface MeetupStats {
  yes: number;
  maybe: number;
  no: number;
  total: number;
}

export interface MemberFormData {
  name: string;
  title: string;
  location: string;
  org: string;
  research: string;
  skills: string;
  projects: string;
  advantages: string;
  needs: string;
  wechat?: string;
  email?: string;
  phone?: string;
  github?: string;
  meetupStatus: MeetupStatus;
}
