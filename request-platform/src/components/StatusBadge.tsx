import { cn } from "@/lib/utils";
import { RequestStatus, STATUS_LABELS } from "@/lib/utils";

const STYLES: Record<RequestStatus, string> = {
  pending: "bg-amber-400/15 text-amber-300 border-amber-400/30",
  in_progress: "bg-brand-cyan/15 text-brand-cyan border-brand-cyan/30",
  completed: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  rejected: "bg-rose-400/15 text-rose-300 border-rose-400/30",
};

export default function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        STYLES[status]
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}
