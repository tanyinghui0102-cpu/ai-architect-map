import { NextResponse } from "next/server";
import { getAllDemands } from "@/lib/demands-store";
import { matchQuery } from "@/lib/match-engine";
import { getAllMembers } from "@/lib/members-store";
import { getAllShowcases } from "@/lib/showcases-store";

export async function POST(request: Request) {
  const body = (await request.json()) as { query?: string };

  if (!body.query?.trim()) {
    return NextResponse.json({ error: "请输入描述内容" }, { status: 400 });
  }

  const [members, demands, showcases] = await Promise.all([
    getAllMembers(),
    getAllDemands(),
    getAllShowcases(),
  ]);

  const result = matchQuery(body.query.trim(), members, demands, showcases);
  return NextResponse.json(result);
}
