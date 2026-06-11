import type { Member, MemberFormData } from "@/types/member";

export function memberToFormData(member: Member): MemberFormData {
  return {
    name: member.name,
    title: member.title,
    location: member.location,
    org: member.org,
    research: member.research,
    skills: member.skills.join(", "),
    projects: member.projects.map((p) => `${p.name} | ${p.desc}`).join("\n"),
    advantages: member.advantages,
    needs: member.needs,
    wechat: member.contact.wechat ?? "",
    email: member.contact.email ?? "",
    phone: member.contact.phone ?? "",
    github: member.contact.github ?? "",
  };
}
