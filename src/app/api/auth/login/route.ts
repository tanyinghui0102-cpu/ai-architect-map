import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/password";
import { getMemberById } from "@/lib/members-store";
import { createSessionToken, sessionCookieOptions } from "@/lib/session";
import { getUserByEmail } from "@/lib/users-store";
import type { LoginPayload } from "@/types/user";
import { toAuthUser } from "@/types/user";

export async function POST(request: Request) {
  const body = (await request.json()) as LoginPayload;

  if (!body.loginEmail?.trim() || !body.password?.trim()) {
    return NextResponse.json({ error: "请填写邮箱和密码" }, { status: 400 });
  }

  const loginEmail = body.loginEmail.trim().toLowerCase();
  const password = body.password.trim();

  const user = await getUserByEmail(loginEmail);
  if (!user) {
    return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
  }

  const role = user.role ?? (user.memberId ? "architect" : "demander");
  const member = user.memberId ? await getMemberById(user.memberId) : null;

  // 架构师名片缺失时仍允许登录，便于补建名片（避免数据迁移后无法登录）
  if (role === "architect" && !member) {
    console.warn(`Login: architect ${user.id} has no linked member record`);
  }

  const token = createSessionToken({
    userId: user.id,
    memberId: user.memberId,
  });

  const response = NextResponse.json({
    user: toAuthUser(user),
    member,
  });
  response.cookies.set(sessionCookieOptions(token));
  return response;
}
