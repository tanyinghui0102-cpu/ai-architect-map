import { NextResponse } from "next/server";
import { getMemberById } from "@/lib/members-store";
import { getSession } from "@/lib/session";
import { getUserById } from "@/lib/users-store";
import { toAuthUser } from "@/types/user";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null, member: null });
  }

  const user = await getUserById(session.userId);
  if (!user) {
    return NextResponse.json({ user: null, member: null });
  }

  const member = user.memberId ? await getMemberById(user.memberId) : null;

  return NextResponse.json(
    {
      user: toAuthUser(user),
      member,
    },
    {
      headers: {
        "Cache-Control": "no-store, private",
      },
    },
  );
}
