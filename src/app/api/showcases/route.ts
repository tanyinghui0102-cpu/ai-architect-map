import { NextResponse } from "next/server";
import { createShowcase, getAllShowcases } from "@/lib/showcases-store";
import type { ShowcaseFormData } from "@/types/showcase";

export async function GET() {
  const showcases = await getAllShowcases();
  return NextResponse.json({ showcases });
}

export async function POST(request: Request) {
  const body = (await request.json()) as ShowcaseFormData;

  if (!body.title?.trim() || !body.description?.trim() || !body.authorName?.trim()) {
    return NextResponse.json(
      { error: "案例标题、描述和作者姓名为必填项" },
      { status: 400 },
    );
  }

  const showcase = await createShowcase(body);
  return NextResponse.json({ showcase }, { status: 201 });
}
