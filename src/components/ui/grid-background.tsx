"use client";

import { cn } from "@/lib/utils";

export function GridBackground({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 opacity-[0.15]",
          "[background-image:linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)]",
          "[background-size:40px_40px]",
        )}
      />
    </div>
  );
}
