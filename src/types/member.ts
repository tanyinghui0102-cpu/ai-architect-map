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

export interface MeetupRegistrationData {
  meetupStatus: MeetupStatus;
  meetupOriginCity?: string;
  meetupOriginLat?: number;
  meetupOriginLng?: number;
}

export interface Member {
  id: string;
  ownerId?: string;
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
  meetupOriginCity?: string;
  meetupOriginLat?: number;
  meetupOriginLng?: number;
  meetupUpdatedAt?: string;
  createdAt: string;
  updatedAt?: string;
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
}
