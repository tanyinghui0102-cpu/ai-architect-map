import type { Showcase, ShowcaseFormData } from "@/types/showcase";

export function showcaseToFormData(showcase: Showcase): ShowcaseFormData {
  return {
    title: showcase.title,
    description: showcase.description,
    tags: showcase.tags.join(", "),
    industry: showcase.industry,
    outcome: showcase.outcome,
    link: showcase.link,
    coverImage: showcase.coverImage,
    techStack: showcase.techStack.join(", "),
    authorName: showcase.authorName,
    authorMemberId: showcase.authorMemberId,
  };
}
