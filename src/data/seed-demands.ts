import type { Demand } from "@/types/demand";

export const seedDemands: Demand[] = [
  {
    id: "d1",
    title: "外贸企业 AI 销售助手需求",
    description:
      "希望搭建面向外贸场景的 AI 销售助手，支持多语言沟通、客户跟进与 CRM 对接，4 周内完成 MVP 验证。",
    tags: ["Agent", "多语言", "CRM"],
    location: "义乌",
    budget: "5-15 万",
    timeline: "4 周内 MVP",
    company: "某外贸企业",
    contact: { name: "张经理" },
    status: "open",
    createdAt: "2026-03-01T00:00:00.000Z",
    isPublic: true,
  },
  {
    id: "d2",
    title: "工厂质检视觉模型部署",
    description:
      "产线质检需引入视觉检测模型，要求边缘部署、低延迟，与现有 MES 系统对接。",
    tags: ["CV", "边缘部署", "YOLO"],
    location: "金华",
    budget: "10-30 万",
    timeline: "6 周试点",
    company: "某制造企业",
    contact: { name: "李工" },
    status: "open",
    createdAt: "2026-03-02T00:00:00.000Z",
    isPublic: true,
  },
  {
    id: "d3",
    title: "企业内部知识库 RAG 改造",
    description:
      "现有文档分散在飞书/网盘，需统一接入 RAG 检索，支持权限分级与私有化部署。",
    tags: ["RAG", "知识库", "私有化"],
    location: "杭州",
    budget: "8-20 万",
    timeline: "8 周交付",
    company: "某科技公司",
    contact: { name: "王总监" },
    status: "matching",
    createdAt: "2026-03-03T00:00:00.000Z",
    isPublic: true,
  },
  {
    id: "d4",
    title: "跨境客服多 Agent 编排",
    description:
      "跨境电商平台客服场景，需多 Agent 协作处理订单、物流、售后，2 周完成 PoC。",
    tags: ["Agent", "工作流", "客服"],
    location: "深圳",
    budget: "面议",
    timeline: "2 周验证",
    company: "某跨境团队",
    contact: { name: "陈产品" },
    status: "open",
    createdAt: "2026-03-04T00:00:00.000Z",
    isPublic: true,
  },
];

export const hotTags = [
  "RAG",
  "Agent",
  "多模态",
  "数字人",
  "知识库",
  "工作流",
  "私有化部署",
  "AI 搜索",
  "智能客服",
  "工业视觉",
];

export const matchReasons = [
  "能力标签匹配：RAG / Agent / 知识库",
  "行业场景匹配：外贸 / 制造 / 电商",
  "交付周期匹配：2-8 周 MVP 能力",
  "地域协同：义乌本地 + 远程支持",
];

export const riskWarnings = [
  "需求边界需进一步确认（数据权限 / 接口范围）",
  "预算与交付范围需二次对齐",
  "部分案例需补充私有化部署细节",
];
