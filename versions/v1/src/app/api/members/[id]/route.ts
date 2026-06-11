import { NextResponse } from "next/server";
import { getMemberById, updateMeetupStatus } from "@/lib/members-store";
import type { MeetupStatus } from "@/types/member";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const member = await getMemberById(id);

  if (!member) {
    return NextResponse.json({ error: "成员不存在" }, { status: 404 });
  }

  return NextResponse.json({ member });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as { meetupStatus?: MeetupStatus };

  if (!body.meetupStatus || !["yes", "maybe", "no"].includes(body.meetupStatus)) {
    return NextResponse.json({ error: "无效的报名状态" }, { status: 400 });
  }

  const member = await updateMeetupStatus(id, body.meetupStatus);
  if (!member) {
    return NextResponse.json({ error: "成员不存在" }, { status: 404 });
  }

  return NextResponse.json({ member });
}
