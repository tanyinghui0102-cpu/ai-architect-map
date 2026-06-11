export type DemandStatus = "open" | "matching" | "closed";

export interface DemandAttachment {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
}

export interface DemandContact {
  name?: string;
  wechat?: string;
  email?: string;
  phone?: string;
}

export interface Demand {
  id: string;
  ownerId?: string;
  title: string;
  description: string;
  tags: string[];
  location: string;
  budget: string;
  timeline: string;
  company: string;
  contact: DemandContact;
  attachments?: DemandAttachment[];
  status: DemandStatus;
  createdAt: string;
  updatedAt?: string;
  isPublic: boolean;
}

export interface DemandFormData {
  title: string;
  description: string;
  tags: string;
  location: string;
  budget: string;
  timeline: string;
  company: string;
  contactName?: string;
  contactWechat?: string;
  contactEmail?: string;
  contactPhone?: string;
  attachments?: DemandAttachment[];
}

export interface DemandUpdateData extends DemandFormData {
  status?: DemandStatus;
}
