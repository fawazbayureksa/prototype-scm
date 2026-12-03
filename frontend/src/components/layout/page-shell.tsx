import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  size?: "default" | "wide";
  className?: string;
  children: ReactNode;
}

export function PageShell({
  title,
  description,
  actions,
  size = "default",
  className,
  children,
}: PageShellProps) {
  return (
    <main
      className={cn(
        "mx-auto w-full px-4 py-6 sm:px-6",
        size === "wide" ? "max-w-[1600px] lg:px-8" : "max-w-5xl py-10",
        "space-y-6",
        className,
      )}
    >
      {(title || description || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            {title && (
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            )}
            {description && (
              <p className="text-sm text-neutral-500">{description}</p>
            )}
          </div>
          {actions}
        </header>
      )}
      {children}
    </main>
  );
}
