import { NextResponse } from "next/server";
import {
  getMemberById,
  updateMeetupRegistration,
  updateMember,
} from "@/lib/members-store";
import { getMemberSession } from "@/lib/auth-guard";
import type { MeetupRegistrationData, MeetupStatus, MemberFormData } from "@/types/member";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const member = await getMemberById(id);

  if (!member) {
    return NextResponse.json({ error: "成员不存在" }, { status: 404 });
  }

  return NextResponse.json({ member });
}

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const auth = await getMemberSession(id);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json()) as MemberFormData;
  if (!body.name?.trim() || !body.title?.trim()) {
    return NextResponse.json({ error: "姓名和一句话介绍为必填项" }, { status: 400 });
  }

  const member = await updateMember(id, body);
  if (!member) {
    return NextResponse.json({ error: "成员不存在" }, { status: 404 });
  }

  return NextResponse.json({ member });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const auth = await getMemberSession(id);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json()) as Partial<MeetupRegistrationData>;

  if (!body.meetupStatus || !["yes", "maybe", "no"].includes(body.meetupStatus)) {
    return NextResponse.json({ error: "请选择是否参加" }, { status: 400 });
  }

  const data: MeetupRegistrationData = {
    meetupStatus: body.meetupStatus as MeetupStatus,
    meetupOriginCity: body.meetupOriginCity,
    meetupOriginLat: body.meetupOriginLat,
    meetupOriginLng: body.meetupOriginLng,
  };

  const member = await updateMeetupRegistration(id, data);
  if (!member) {
    return NextResponse.json({ error: "成员不存在" }, { status: 404 });
  }

  return NextResponse.json({ member });
}
