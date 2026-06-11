import { NextResponse } from "next/server";
import {
  createMember,
  getAllMembers,
  getMeetupStats,
} from "@/lib/members-store";
import type { MemberFormData } from "@/types/member";

export async function GET() {
  const members = await getAllMembers();
  const stats = await getMeetupStats();
  return NextResponse.json({ members, stats });
}

export async function POST(request: Request) {
  const body = (await request.json()) as MemberFormData;

  if (!body.name?.trim() || !body.title?.trim()) {
    return NextResponse.json(
      { error: "姓名和一句话介绍为必填项" },
      { status: 400 },
    );
  }

  const member = await createMember(body);
  const stats = await getMeetupStats();
  return NextResponse.json({ member, stats }, { status: 201 });
}
