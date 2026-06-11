import { cn } from "@/lib/utils";

interface LinearButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}

export function LinearButton({
  children,
  className,
  variant = "primary",
  ...props
}: LinearButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition",
        variant === "primary" &&
          "bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-50",
        variant === "ghost" &&
          "border border-[var(--border)] bg-transparent text-[var(--foreground)] hover:border-zinc-600 hover:bg-[var(--surface)] disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
