import type { ReactNode } from "react";

export type StatusTone = "success" | "warning" | "danger" | "neutral";

const TONE_CLASS: Record<StatusTone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-bg-subtle text-fg-subtle",
};

const DOT_CLASS: Record<StatusTone, string> = {
  success: "bg-brand",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-fg-muted",
};

type StatusBadgeProps = {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
};

function StatusBadge({ tone, children, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={`text-ui-xs inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold whitespace-nowrap ${TONE_CLASS[tone]} ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${DOT_CLASS[tone]}`}
      />
      {children}
    </span>
  );
}

export default StatusBadge;
