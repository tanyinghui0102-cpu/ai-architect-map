/** 飞书多维表格结构定义（列名须与 src/lib/feishu/fields.ts 一致） */

export const FEISHU_FIELD = {
  text: 1,
  number: 2,
  singleSelect: 3,
};

export const TABLE_SCHEMAS = [
  {
    tableName: "架构师名片",
    envKey: "FEISHU_TABLE_MEMBERS",
    fields: [
      { name: "记录ID", type: FEISHU_FIELD.text },
      { name: "用户ID", type: FEISHU_FIELD.text },
      { name: "姓名", type: FEISHU_FIELD.text },
      { name: "一句话介绍", type: FEISHU_FIELD.text },
      { name: "城市", type: FEISHU_FIELD.text },
      { name: "公司", type: FEISHU_FIELD.text },
      { name: "研究方向", type: FEISHU_FIELD.text },
      { name: "技能标签", type: FEISHU_FIELD.text },
      { name: "项目经历", type: FEISHU_FIELD.text },
      { name: "优势", type: FEISHU_FIELD.text },
      { name: "需求", type: FEISHU_FIELD.text },
      { name: "微信", type: FEISHU_FIELD.text },
      { name: "邮箱", type: FEISHU_FIELD.text },
      { name: "手机", type: FEISHU_FIELD.text },
      { name: "GitHub", type: FEISHU_FIELD.text },
      {
        name: "活动状态",
        type: FEISHU_FIELD.singleSelect,
        options: ["愿意参加", "暂不确定", "无法参加"],
      },
      { name: "出发城市", type: FEISHU_FIELD.text },
      { name: "出发纬度", type: FEISHU_FIELD.text },
      { name: "出发经度", type: FEISHU_FIELD.text },
      {
        name: "是否公开",
        type: FEISHU_FIELD.singleSelect,
        options: ["是", "否"],
      },
      { name: "创建时间", type: FEISHU_FIELD.text },
      { name: "更新时间", type: FEISHU_FIELD.text },
    ],
  },
  {
    tableName: "需求发布",
    envKey: "FEISHU_TABLE_DEMANDS",
    fields: [
      { name: "记录ID", type: FEISHU_FIELD.text },
      { name: "用户ID", type: FEISHU_FIELD.text },
      { name: "标题", type: FEISHU_FIELD.text },
      { name: "描述", type: FEISHU_FIELD.text },
      { name: "标签", type: FEISHU_FIELD.text },
      { name: "地点", type: FEISHU_FIELD.text },
      { name: "预算", type: FEISHU_FIELD.text },
      { name: "周期", type: FEISHU_FIELD.text },
      { name: "公司", type: FEISHU_FIELD.text },
      { name: "联系人", type: FEISHU_FIELD.text },
      { name: "联系微信", type: FEISHU_FIELD.text },
      { name: "联系邮箱", type: FEISHU_FIELD.text },
      { name: "联系电话", type: FEISHU_FIELD.text },
      { name: "附件JSON", type: FEISHU_FIELD.text },
      {
        name: "状态",
        type: FEISHU_FIELD.singleSelect,
        options: ["开放中", "对接中", "已关闭"],
      },
      {
        name: "是否公开",
        type: FEISHU_FIELD.singleSelect,
        options: ["是", "否"],
      },
      { name: "创建时间", type: FEISHU_FIELD.text },
      { name: "更新时间", type: FEISHU_FIELD.text },
    ],
  },
  {
    tableName: "案例展示",
    envKey: "FEISHU_TABLE_SHOWCASES",
    fields: [
      { name: "记录ID", type: FEISHU_FIELD.text },
      { name: "标题", type: FEISHU_FIELD.text },
      { name: "描述", type: FEISHU_FIELD.text },
      { name: "标签", type: FEISHU_FIELD.text },
      { name: "行业", type: FEISHU_FIELD.text },
      { name: "成果", type: FEISHU_FIELD.text },
      { name: "链接", type: FEISHU_FIELD.text },
      { name: "封面图", type: FEISHU_FIELD.text },
      { name: "技术栈", type: FEISHU_FIELD.text },
      { name: "作者", type: FEISHU_FIELD.text },
      { name: "作者名片ID", type: FEISHU_FIELD.text },
      {
        name: "是否公开",
        type: FEISHU_FIELD.singleSelect,
        options: ["是", "否"],
      },
      { name: "创建时间", type: FEISHU_FIELD.text },
    ],
  },
];

export function toFeishuFieldPayload(field) {
  const payload = {
    field_name: field.name,
    type: field.type,
  };
  if (field.options?.length) {
    payload.property = {
      options: field.options.map((name) => ({ name })),
    };
  }
  return payload;
}
