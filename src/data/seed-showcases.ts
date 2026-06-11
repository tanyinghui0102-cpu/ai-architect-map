import type { Showcase } from "@/types/showcase";

export const seedShowcases: Showcase[] = [
  {
    id: "s1",
    title: "制造业知识库 RAG 系统",
    description:
      "为中型制造企业搭建内部知识库，整合 SOP、设备手册与维修记录，支持语义检索与引用溯源。",
    tags: ["RAG", "知识库", "制造业"],
    industry: "制造业",
    outcome: "检索准确率 89%，工单处理效率提升 40%",
    techStack: ["LangChain", "Milvus", "FastAPI"],
    authorName: "示例架构师",
    createdAt: "2026-02-15T00:00:00.000Z",
    isPublic: true,
  },
  {
    id: "s2",
    title: "外贸 AI 客服 Agent",
    description:
      "多语言客服 Agent，对接 WhatsApp 与邮件渠道，自动处理询价与订单跟进。",
    tags: ["Agent", "多语言", "客服"],
    industry: "外贸",
    outcome: "2 周 MVP 上线，人工介入率下降 35%",
    techStack: ["Dify", "OpenAI API", "Node.js"],
    authorName: "示例工程师",
    createdAt: "2026-02-20T00:00:00.000Z",
    isPublic: true,
  },
];
