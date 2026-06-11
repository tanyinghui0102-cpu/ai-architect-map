import { cn } from "@/lib/utils";
import { Spotlight } from "@/components/ui/spotlight";

interface LinearCardProps {
  children: React.ReactNode;
  className?: string;
}

export function LinearCard({ children, className }: LinearCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]",
        className,
      )}
    >
      <Spotlight fill="rgba(94,106,210,0.06)" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
