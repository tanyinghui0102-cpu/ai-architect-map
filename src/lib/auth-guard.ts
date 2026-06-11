import { NextResponse } from "next/server";
import { getDemandById } from "@/lib/demands-store";
import { getSession } from "@/lib/session";
import { getUserById } from "@/lib/users-store";
import type { User } from "@/types/user";

export async function getMemberSession(memberId: string) {
  const session = await getSession();
  if (!session || !session.memberId || session.memberId !== memberId) {
    return NextResponse.json({ error: "请先登录后再操作" }, { status: 401 });
  }
  return session;
}

export async function getAuthenticatedUser(): Promise<
  { user: User; session: NonNullable<Awaited<ReturnType<typeof getSession>>> } | NextResponse
> {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const user = await getUserById(session.userId);
  if (!user) {
    return NextResponse.json({ error: "用户不存在" }, { status: 401 });
  }

  return { user, session };
}

export async function requireDemanderRole() {
  const result = await getAuthenticatedUser();
  if (result instanceof NextResponse) return result;

  const role = result.user.role ?? (result.user.memberId ? "architect" : "demander");
  if (role !== "demander") {
    return NextResponse.json(
      { error: "请使用需求方账号发布需求" },
      { status: 403 },
    );
  }

  return result;
}

export async function getDemandOwnerSession(demandId: string) {
  const result = await getAuthenticatedUser();
  if (result instanceof NextResponse) return result;

  const demand = await getDemandById(demandId);
  if (!demand) {
    return NextResponse.json({ error: "需求不存在" }, { status: 404 });
  }

  if (demand.ownerId && demand.ownerId !== result.user.id) {
    return NextResponse.json({ error: "无权修改该需求" }, { status: 403 });
  }

  if (!demand.ownerId) {
    return NextResponse.json({ error: "该需求未绑定账号，无法编辑" }, { status: 403 });
  }

  return { ...result, demand };
}
