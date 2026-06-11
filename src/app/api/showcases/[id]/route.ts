import { NextResponse } from "next/server";
import { getShowcaseById, updateShowcase } from "@/lib/showcases-store";
import type { ShowcaseFormData } from "@/types/showcase";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const showcase = await getShowcaseById(id);
  if (!showcase) {
    return NextResponse.json({ error: "案例不存在" }, { status: 404 });
  }
  return NextResponse.json({ showcase });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = (await request.json()) as ShowcaseFormData;

  if (!body.title?.trim() || !body.description?.trim() || !body.authorName?.trim()) {
    return NextResponse.json(
      { error: "案例标题、描述和作者姓名为必填项" },
      { status: 400 },
    );
  }

  const showcase = await updateShowcase(id, body);
  if (!showcase) {
    return NextResponse.json({ error: "案例不存在" }, { status: 404 });
  }
  return NextResponse.json({ showcase });
}
