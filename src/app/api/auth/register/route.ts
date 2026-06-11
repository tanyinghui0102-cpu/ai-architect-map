import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { createMember } from "@/lib/members-store";
import { createSessionToken, sessionCookieOptions } from "@/lib/session";
import { createUser, getUserByEmail } from "@/lib/users-store";
import type { RegisterPayload } from "@/types/user";
import { toAuthUser } from "@/types/user";

export async function POST(request: Request) {
  const body = (await request.json()) as RegisterPayload;

  if (!body.loginEmail?.trim() || !body.password?.trim()) {
    return NextResponse.json({ error: "请填写登录邮箱和密码" }, { status: 400 });
  }

  if (body.password.length < 6) {
    return NextResponse.json({ error: "密码至少 6 位" }, { status: 400 });
  }

  const role = body.role === "demander" ? "demander" : "architect";

  if (role === "architect" && (!body.name?.trim() || !body.title?.trim())) {
    return NextResponse.json({ error: "姓名和一句话介绍为必填项" }, { status: 400 });
  }

  if (role === "demander" && !body.name?.trim()) {
    return NextResponse.json({ error: "请填写称呼或姓名" }, { status: 400 });
  }

  const existing = await getUserByEmail(body.loginEmail);
  if (existing) {
    return NextResponse.json({ error: "该邮箱已注册，请直接登录" }, { status: 409 });
  }

  try {
    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(body.password);

    if (role === "architect") {
      const member = await createMember(
        {
          name: body.name,
          title: body.title,
          location: body.location,
          org: body.org,
          research: body.research,
          skills: body.skills,
          projects: body.projects,
          advantages: body.advantages,
          needs: body.needs,
          wechat: body.wechat,
          email: body.email,
          phone: body.phone,
          github: body.github,
        },
        userId,
      );

      const user = await createUser({
        id: userId,
        loginEmail: body.loginEmail,
        passwordHash,
        role: "architect",
        memberId: member.id,
        displayName: body.name,
      });

      const token = createSessionToken({ userId: user.id, memberId: member.id });
      const response = NextResponse.json(
        { user: toAuthUser(user), member },
        { status: 201 },
      );
      response.cookies.set(sessionCookieOptions(token));
      return response;
    }

    const user = await createUser({
      id: userId,
      loginEmail: body.loginEmail,
      passwordHash,
      role: "demander",
      displayName: body.name,
      company: body.company || body.org,
    });

    const token = createSessionToken({ userId: user.id });
    const response = NextResponse.json(
      { user: toAuthUser(user), member: null },
      { status: 201 },
    );
    response.cookies.set(sessionCookieOptions(token));
    return response;
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "注册失败" },
      { status: 500 },
    );
  }
}
