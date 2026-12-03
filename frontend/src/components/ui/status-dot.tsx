import { cn } from "@/lib/utils";

interface StatusDotProps {
  active?: boolean;
  pulse?: boolean;
  activeClassName?: string;
  inactiveClassName?: string;
  className?: string;
}

export function StatusDot({
  active = false,
  pulse = active,
  activeClassName = "bg-emerald-500",
  inactiveClassName = "bg-neutral-400",
  className,
}: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-block h-2 w-2 rounded-full",
        active ? activeClassName : inactiveClassName,
        pulse && "animate-pulse",
        className,
      )}
    />
  );
}
