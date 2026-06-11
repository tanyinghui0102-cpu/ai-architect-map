import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-guard";
import { uploadFileToBlob } from "@/lib/file-upload";

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser();
  if (auth instanceof NextResponse) return auth;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const category = (formData.get("category") as string) || "general";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "请选择文件" }, { status: 400 });
    }

    const meta = await uploadFileToBlob(file, auth.user.id, category);
    return NextResponse.json({ file: meta }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "上传失败" },
      { status: 400 },
    );
  }
}
