import { put } from "@vercel/blob";
import { useBlobStorage } from "@/lib/blob-json-store";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

export interface UploadedFileMeta {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
}

function getExtension(name: string) {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

export function validateUploadFile(file: File) {
  if (!useBlobStorage()) {
    throw new Error("未配置文件存储，请联系管理员设置 BLOB_READ_WRITE_TOKEN");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("文件大小不能超过 10MB");
  }

  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error("不支持的文件类型，仅支持 PDF、Word、PNG、JPG、WEBP");
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("不支持的文件 MIME 类型");
  }
}

export async function uploadFileToBlob(
  file: File,
  userId: string,
  category: string,
): Promise<UploadedFileMeta> {
  validateUploadFile(file);

  const id = crypto.randomUUID();
  const safeName = file.name.replace(/[^\w.\-()\u4e00-\u9fff]/g, "_");
  const pathname = `uploads/${category}/${userId}/${id}-${safeName}`;

  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: false,
    contentType: file.type || "application/octet-stream",
  });

  return {
    id,
    name: file.name,
    url: blob.url,
    size: file.size,
    mimeType: file.type || "application/octet-stream",
  };
}
