"use client";

import { cn } from "@/lib/utils";
import { Spotlight } from "@/components/ui/spotlight";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className }: SpotlightCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950/80",
        className,
      )}
    >
      <Spotlight fill="rgba(120,119,198,0.12)" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
