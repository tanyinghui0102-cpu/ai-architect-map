"use client";

import { cn } from "@/lib/utils";

interface AnimatedGradientTextProps {
  children: React.ReactNode;
  className?: string;
}

export function AnimatedGradientText({
  children,
  className,
}: AnimatedGradientTextProps) {
  return (
    <span
      className={cn(
        "inline-flex animate-gradient bg-[length:200%_auto] bg-clip-text text-transparent",
        "bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300",
        className,
      )}
    >
      {children}
    </span>
  );
}
