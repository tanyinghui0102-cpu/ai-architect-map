# 版本说明

## Version 1 — 社交名片 MVP

**路径：** `versions/v1/`

**功能：**
- 暗色 Aurora + Bento 名片墙首页
- 成员搜索 / 筛选 / 详情页
- 分步填写名片 + 周日义乌报名
- Vercel Blob 数据持久化 + 本地缓存兜底

**页面：**
- `/` 名片墙
- `/join` 填写名片
- `/member/[id]` 详情

---

## Version 2 — 供需撮合平台布局（当前开发版）

**路径：** 项目根目录 `/`

**在 v1 基础上新增：**
- 左侧导航 + 顶栏多模块（对话撮合、供方广场、需求广场等）
- 对话输入区 + 快捷操作
- 三栏：推荐供方 / 需求卡片 / 匹配洞察
- 热门能力标签
- 子页面：`/providers` `/demands` `/showcases` `/events` `/leads`

**UI 风格：** 延续 v1 暗色紫粉渐变，未改视觉体系。

---

## 如何运行

### 运行 v2（默认，项目根目录）

```powershell
cd "d:\随便\随便\ai-architect-map"
npm install
npm run dev
```

### 运行 v1（历史版本）

```powershell
cd "d:\随便\随便\ai-architect-map\versions\v1"
npm install
npm run dev
```

> v1 与 v2 需分别 `npm install`，端口默认均为 3000，同时运行请改端口：  
> `npm run dev -- -p 3001`

---

## 部署

- **v2 生产地址：** https://ai-architect-map-beryl.vercel.app  
- 部署 v1：在 `versions/v1` 目录执行 `npx vercel --prod --yes`
