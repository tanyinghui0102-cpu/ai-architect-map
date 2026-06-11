"use client";

import { useRef, useState } from "react";
import { Loader2, Paperclip, X } from "lucide-react";
import type { DemandAttachment } from "@/types/demand";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  category: string;
  accept?: string;
  multiple?: boolean;
  value: DemandAttachment[];
  onChange: (files: DemandAttachment[]) => void;
  label?: string;
  hint?: string;
}

export function FileUpload({
  category,
  accept = ".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp",
  multiple = true,
  value,
  onChange,
  label = "附件",
  hint = "支持 PDF、Word、PNG、JPG、WEBP，单文件最大 10MB",
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;

    setUploading(true);
    setError(null);

    try {
      const files = multiple ? Array.from(fileList) : [fileList[0]];
      const uploaded: DemandAttachment[] = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", category);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "上传失败");
        uploaded.push(data.file);
      }

      onChange(multiple ? [...value, ...uploaded] : uploaded);
    } catch (e) {
      setError(e instanceof Error ? e.message : "上传失败");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeFile(id: string) {
    onChange(value.filter((f) => f.id !== id));
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-neutral-300">{label}</p>
        {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
      </div>

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/80 px-4 py-2 text-sm text-neutral-300 transition hover:border-neutral-600",
          uploading && "cursor-not-allowed opacity-60",
        )}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Paperclip className="h-4 w-4" />
        )}
        {uploading ? "上传中..." : multiple ? "添加附件" : "选择文件"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {error && <p className="text-sm text-amber-400">{error}</p>}

      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-900/50 px-3 py-2"
            >
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-sm text-[var(--accent)] hover:underline"
              >
                {file.name}
              </a>
              <button
                type="button"
                onClick={() => removeFile(file.id)}
                className="shrink-0 text-neutral-500 hover:text-white"
                aria-label="移除文件"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface ImageUploadProps {
  category: string;
  value?: string;
  onChange: (url: string | undefined) => void;
  label?: string;
}

export function ImageUpload({
  category,
  value,
  onChange,
  label = "封面图片",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "上传失败");
      onChange(data.file.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "上传失败");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral-300">{label}</p>

      {value && (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="封面预览" className="max-h-40 rounded-lg border border-neutral-800 object-cover" />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="absolute -right-2 -top-2 rounded-full bg-neutral-800 p-1 text-neutral-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/80 px-4 py-2 text-sm text-neutral-300 hover:border-neutral-600 disabled:opacity-60"
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
        {uploading ? "上传中..." : value ? "更换图片" : "上传图片"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {error && <p className="text-sm text-amber-400">{error}</p>}
    </div>
  );
}
