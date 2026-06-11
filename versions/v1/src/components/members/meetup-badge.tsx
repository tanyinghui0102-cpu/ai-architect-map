import type { MeetupStatus } from "@/types/member";
import { cn } from "@/lib/utils";

const labels: Record<MeetupStatus, string> = {
  yes: "周日参加",
  maybe: "暂不确定",
  no: "暂时来不了",
};

const styles: Record<MeetupStatus, string> = {
  yes: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  maybe: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  no: "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
};

export function MeetupBadge({ status }: { status: MeetupStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status],
      )}
    >
      {labels[status]}
    </span>
  );
}
