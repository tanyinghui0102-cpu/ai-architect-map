/** 飞书多维表格列名 — 需与表格中字段名完全一致 */

export const MEMBER_FIELDS = {
  id: "记录ID",
  ownerId: "用户ID",
  name: "姓名",
  title: "一句话介绍",
  location: "城市",
  org: "公司",
  research: "研究方向",
  skills: "技能标签",
  projects: "项目经历",
  advantages: "优势",
  needs: "需求",
  wechat: "微信",
  email: "邮箱",
  phone: "手机",
  github: "GitHub",
  meetupStatus: "活动状态",
  meetupOriginCity: "出发城市",
  meetupOriginLat: "出发纬度",
  meetupOriginLng: "出发经度",
  isPublic: "是否公开",
  createdAt: "创建时间",
  updatedAt: "更新时间",
} as const;

export const DEMAND_FIELDS = {
  id: "记录ID",
  ownerId: "用户ID",
  title: "标题",
  description: "描述",
  tags: "标签",
  location: "地点",
  budget: "预算",
  timeline: "周期",
  company: "公司",
  contactName: "联系人",
  contactWechat: "联系微信",
  contactEmail: "联系邮箱",
  contactPhone: "联系电话",
  attachments: "附件JSON",
  status: "状态",
  isPublic: "是否公开",
  createdAt: "创建时间",
  updatedAt: "更新时间",
} as const;

export const SHOWCASE_FIELDS = {
  id: "记录ID",
  title: "标题",
  description: "描述",
  tags: "标签",
  industry: "行业",
  outcome: "成果",
  link: "链接",
  coverImage: "封面图",
  techStack: "技术栈",
  authorName: "作者",
  authorMemberId: "作者名片ID",
  isPublic: "是否公开",
  createdAt: "创建时间",
} as const;

export const MEETUP_STATUS_LABELS = {
  yes: "愿意参加",
  maybe: "暂不确定",
  no: "无法参加",
} as const;

export const MEETUP_STATUS_VALUES: Record<string, "yes" | "maybe" | "no"> = {
  愿意参加: "yes",
  暂不确定: "maybe",
  无法参加: "no",
};

export const DEMAND_STATUS_LABELS = {
  open: "开放中",
  matching: "对接中",
  closed: "已关闭",
} as const;

export const DEMAND_STATUS_VALUES: Record<string, "open" | "matching" | "closed"> = {
  开放中: "open",
  对接中: "matching",
  已关闭: "closed",
};
