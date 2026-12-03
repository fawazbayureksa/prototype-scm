import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  valueClassName?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon,
  valueClassName,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl bg-white p-3 shadow-2xs ring-1 ring-neutral-200/70 dark:bg-neutral-950 dark:ring-neutral-800",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-neutral-500">{label}</p>
        {icon}
      </div>
      <p className={cn("mt-1 text-2xl font-semibold tabular-nums", valueClassName)}>
        {value}
      </p>
    </div>
  );
}
