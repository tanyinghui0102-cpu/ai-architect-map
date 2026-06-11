import { NextResponse } from "next/server";
import { useFeishuStorage } from "@/lib/feishu/config";
import { syncSeedDataToFeishu } from "@/lib/feishu/sync-seed";

function authorized(request: Request) {
  const secret = process.env.RESEED_SECRET || process.env.SESSION_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  if (!useFeishuStorage()) {
    return NextResponse.json(
      {
        error:
          "未配置飞书。请设置 FEISHU_APP_ID、FEISHU_APP_SECRET、FEISHU_BITABLE_APP_TOKEN 及三张表的 table_id",
      },
      { status: 500 },
    );
  }

  try {
    const url = new URL(request.url);
    const force = url.searchParams.get("force") === "1";
    const result = await syncSeedDataToFeishu({ force });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "同步失败" },
      { status: 500 },
    );
  }
}
