import type { Demand, DemandUpdateData } from "@/types/demand";

export function demandToFormData(demand: Demand): DemandUpdateData {
  return {
    title: demand.title,
    description: demand.description,
    tags: demand.tags.join(", "),
    location: demand.location,
    budget: demand.budget,
    timeline: demand.timeline,
    company: demand.company,
    contactName: demand.contact.name,
    contactWechat: demand.contact.wechat,
    contactEmail: demand.contact.email,
    contactPhone: demand.contact.phone,
    attachments: demand.attachments ?? [],
    status: demand.status,
  };
}
