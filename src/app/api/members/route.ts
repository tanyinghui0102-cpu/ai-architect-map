import { NextResponse } from "next/server";
import {
  getAllMembers,
  getMeetupStats,
} from "@/lib/members-store";

export async function GET() {
  const members = await getAllMembers();
  const stats = await getMeetupStats();
  return NextResponse.json({ members, stats });
}

export async function POST(request: Request) {
  return NextResponse.json(
    { error: "请使用注册接口创建账号与名片：POST /api/auth/register" },
    { status: 403 },
  );
}
