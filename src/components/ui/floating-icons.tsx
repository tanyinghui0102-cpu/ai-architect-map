"use client";

import { Brain, Cpu, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const icons = [
  { Icon: Brain, className: "left-[8%] top-[12%] animate-[float_6s_ease-in-out_infinite]" },
  { Icon: Cpu, className: "right-[10%] top-[20%] animate-[float_7s_ease-in-out_infinite_1s]" },
  { Icon: Sparkles, className: "right-[18%] bottom-[15%] animate-[float_5s_ease-in-out_infinite_0.5s]" },
];

export function FloatingIcons({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden opacity-20", className)}>
      {icons.map(({ Icon, className: iconClass }, i) => (
        <Icon key={i} className={cn("absolute h-5 w-5 text-[var(--accent)]", iconClass)} />
      ))}
    </div>
  );
}
