import { hotTags } from "@/data/seed-demands";
import type { Demand } from "@/types/demand";
import type { Member } from "@/types/member";
import type { Showcase } from "@/types/showcase";

export type MatchIntent = "find_provider" | "find_demand" | "find_showcase" | "general";

export interface ScoredMatch<T> {
  item: T;
  score: number;
  reasons: string[];
}

export interface MatchQueryResult {
  intent: MatchIntent;
  summary: string;
  members: ScoredMatch<Member>[];
  demands: ScoredMatch<Demand>[];
  showcases: ScoredMatch<Showcase>[];
}

const KNOWN_KEYWORDS = [
  ...hotTags,
  "架构师",
  "工程师",
  "产品经理",
  "顾问",
  "MVP",
  "落地",
  "部署",
  "外贸",
  "制造",
  "电商",
  "跨境",
  "客服",
  "视觉",
  "多模态",
  "LLM",
  "大模型",
  "Python",
  "私有化",
];

const PROVIDER_HINTS = /找|需要|招聘|架构师|工程师|供方|人才|谁能|谁会|擅长|熟悉/;
const DEMAND_HINTS = /需求|项目|外包|预算|招标|合作方|甲方/;
const SHOWCASE_HINTS = /案例|参考|做过|落地经验|交付|demo|示范/;

const LOCATIONS = ["义乌", "金华", "杭州", "深圳", "上海", "北京", "宁波", "温州"];

function detectIntent(query: string): MatchIntent {
  const scores = {
    find_provider: 0,
    find_demand: 0,
    find_showcase: 0,
  };

  if (PROVIDER_HINTS.test(query)) scores.find_provider += 2;
  if (DEMAND_HINTS.test(query)) scores.find_demand += 2;
  if (SHOWCASE_HINTS.test(query)) scores.find_showcase += 2;

  const max = Math.max(scores.find_provider, scores.find_demand, scores.find_showcase);
  if (max === 0) return "general";
  if (scores.find_provider === max) return "find_provider";
  if (scores.find_demand === max) return "find_demand";
  return "find_showcase";
}

function extractTokens(query: string): string[] {
  const tokens = new Set<string>();
  const lower = query.toLowerCase();

  query
    .split(/[\s,，、。.!！?？；;：:/\\|]+/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 2)
    .forEach((p) => tokens.add(p.toLowerCase()));

  for (const kw of KNOWN_KEYWORDS) {
    if (lower.includes(kw.toLowerCase()) || query.includes(kw)) {
      tokens.add(kw.toLowerCase());
    }
  }

  for (const loc of LOCATIONS) {
    if (query.includes(loc)) tokens.add(loc);
  }

  return Array.from(tokens);
}

function scoreAgainstFields(
  fields: { text: string; weight: number; label?: string }[],
  tokens: string[],
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const seen = new Set<string>();

  for (const token of tokens) {
    if (token.length < 2) continue;

    for (const field of fields) {
      const hay = field.text.toLowerCase();
      const needle = token.toLowerCase();
      if (hay.includes(needle) || field.text.includes(token)) {
        score += field.weight;
        const key = `${token}:${field.label ?? "match"}`;
        if (!seen.has(key)) {
          seen.add(key);
          reasons.push(
            field.label
              ? `${field.label}匹配「${token}」`
              : `关键词「${token}」匹配`,
          );
        }
      }
    }
  }

  return { score, reasons: reasons.slice(0, 4) };
}

function scoreMember(member: Member, tokens: string[], query: string): ScoredMatch<Member> {
  const projectText = member.projects.map((p) => `${p.name} ${p.desc}`).join(" ");

  const { score, reasons } = scoreAgainstFields(
    [
      { text: member.skills.join(" "), weight: 15, label: "技能标签" },
      { text: member.title, weight: 12, label: "一句话介绍" },
      { text: member.advantages, weight: 10, label: "优势描述" },
      { text: member.research, weight: 8, label: "研究方向" },
      { text: projectText, weight: 10, label: "项目案例" },
      { text: member.needs, weight: 6, label: "需求描述" },
      { text: member.location, weight: 8, label: "地域" },
      { text: member.org, weight: 4 },
    ],
    tokens,
  );

  let finalScore = score;
  const finalReasons = [...reasons];

  if (query.includes("义乌") && member.location.includes("义乌")) {
    finalScore += 12;
    finalReasons.push("义乌本地协同");
  }


  return { item: member, score: finalScore, reasons: finalReasons };
}

function scoreDemand(demand: Demand, tokens: string[], query: string): ScoredMatch<Demand> {
  const { score, reasons } = scoreAgainstFields(
    [
      { text: demand.tags.join(" "), weight: 15, label: "需求标签" },
      { text: demand.title, weight: 12, label: "项目标题" },
      { text: demand.description, weight: 10, label: "需求描述" },
      { text: demand.location, weight: 8, label: "地域" },
      { text: demand.company, weight: 4 },
      { text: demand.budget, weight: 4 },
      { text: demand.timeline, weight: 4 },
    ],
    tokens,
  );

  let finalScore = score;
  const finalReasons = [...reasons];

  if (demand.status === "open") finalScore += 5;
  if (query.includes("义乌") && demand.location.includes("义乌")) {
    finalScore += 10;
    finalReasons.push("义乌本地需求");
  }

  return { item: demand, score: finalScore, reasons: finalReasons };
}

function scoreShowcase(showcase: Showcase, tokens: string[]): ScoredMatch<Showcase> {
  const { score, reasons } = scoreAgainstFields(
    [
      { text: showcase.tags.join(" "), weight: 15, label: "案例标签" },
      { text: showcase.title, weight: 12, label: "案例标题" },
      { text: showcase.description, weight: 10, label: "案例描述" },
      { text: showcase.industry, weight: 8, label: "行业" },
      { text: showcase.outcome, weight: 8, label: "交付成果" },
      { text: showcase.techStack.join(" "), weight: 10, label: "技术栈" },
    ],
    tokens,
  );

  return { item: showcase, score, reasons };
}

function buildSummary(intent: MatchIntent, topMembers: number, topDemands: number, topShowcases: number): string {
  if (intent === "find_provider" && topMembers > 0) {
    return `已为你找到 ${topMembers} 位可能匹配的技术供方`;
  }
  if (intent === "find_demand" && topDemands > 0) {
    return `已为你找到 ${topDemands} 条相关需求`;
  }
  if (intent === "find_showcase" && topShowcases > 0) {
    return `已为你找到 ${topShowcases} 个参考案例`;
  }
  if (topMembers + topDemands + topShowcases === 0) {
    return "暂未找到强匹配结果，建议补充更具体的能力标签或地域信息";
  }
  return `为你匹配了 ${topMembers} 位供方、${topDemands} 条需求、${topShowcases} 个案例`;
}

export function matchQuery(
  query: string,
  members: Member[],
  demands: Demand[],
  showcases: Showcase[],
): MatchQueryResult {
  const trimmed = query.trim();
  const tokens = extractTokens(trimmed);
  const intent = detectIntent(trimmed);

  const scoredMembers = members
    .map((m) => scoreMember(m, tokens, trimmed))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const scoredDemands = demands
    .map((d) => scoreDemand(d, tokens, trimmed))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const scoredShowcases = showcases
    .map((s) => scoreShowcase(s, tokens))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (scoredMembers.length === 0 && tokens.length > 0) {
    const fallbackMembers = members
      .map((m) => scoreMember(m, tokens.slice(0, 3), trimmed))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    if (fallbackMembers[0]?.score === 0) {
      scoredMembers.push(
        ...members.slice(0, 3).map((item) => ({
          item,
          score: 1,
          reasons: ["综合推荐供方"],
        })),
      );
    } else {
      scoredMembers.push(...fallbackMembers.filter((m) => m.score > 0));
    }
  }

  return {
    intent,
    summary: buildSummary(intent, scoredMembers.length, scoredDemands.length, scoredShowcases.length),
    members: scoredMembers,
    demands: scoredDemands,
    showcases: scoredShowcases,
  };
}
