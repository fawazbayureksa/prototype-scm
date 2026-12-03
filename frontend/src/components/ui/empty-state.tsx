import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-8 text-center",
        className,
      )}
    >
      {icon}
      <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
        {title}
      </p>
      {description && (
        <p className="max-w-xs text-[11px] text-neutral-400">{description}</p>
      )}
      {action}
    </div>
  );
}
