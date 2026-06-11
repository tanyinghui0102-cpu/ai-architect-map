"use client";

import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
}

export function BentoGrid({ children, className, ...props }: BentoGridProps) {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface BentoCardProps extends ComponentPropsWithoutRef<"div"> {
  name: string;
  description: string;
  href: string;
  cta?: string;
  background?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
}

export function BentoCard({
  name,
  description,
  href,
  cta = "查看详情",
  background,
  icon,
  footer,
  className,
  ...props
}: BentoCardProps) {
  return (
    <div
      className={cn(
        "group relative flex h-full min-h-[320px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-all duration-300",
        "hover:border-violet-500/40 hover:bg-white/[0.06] hover:shadow-[0_0_40px_-12px_rgba(139,92,246,0.45)]",
        className,
      )}
      {...props}
    >
      {background && (
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 transition-opacity group-hover:opacity-100">
          {background}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {icon && <div className="shrink-0 text-violet-400">{icon}</div>}
        <div className="space-y-1">
          <h3 className="text-lg font-semibold tracking-tight text-white">{name}</h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400">{description}</p>
        </div>
        <div className="mt-auto">{footer}</div>
      </div>

      <Link
        href={href}
        className="mt-4 inline-flex shrink-0 items-center gap-1 text-sm font-medium text-violet-300 transition-transform group-hover:translate-x-0.5"
      >
        {cta}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
