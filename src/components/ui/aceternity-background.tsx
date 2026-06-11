"use client";

import { GridBackground } from "@/components/ui/grid-background";

export function LinearBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 bg-[var(--background)]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_50%_-10%,rgba(94,106,210,0.12),transparent)]" />
      <GridBackground />
    </div>
  );
}

export function AceternityBackground() {
  return <LinearBackground />;
}
