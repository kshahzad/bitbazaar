import type { ReactNode } from "react";
import { initials } from "@/lib/format";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("card p-5", className)}>{children}</div>;
}

const BADGE_COLORS: Record<string, string> = {
  brand: "bg-brand-50 text-brand-700",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-rose-50 text-rose-700",
  slate: "bg-slate-100 text-slate-600",
  blue: "bg-sky-50 text-sky-700",
};

export function Badge({
  children,
  color = "slate",
  className,
}: {
  children: ReactNode;
  color?: keyof typeof BADGE_COLORS;
  className?: string;
}) {
  return <span className={cn("chip", BADGE_COLORS[color], className)}>{children}</span>;
}

const STATUS_COLOR: Record<string, keyof typeof BADGE_COLORS> = {
  PENDING: "amber",
  OPEN: "blue",
  MATCHING: "blue",
  SUBMITTED: "blue",
  ACCEPTED: "green",
  DISPATCHED: "brand",
  DELIVERED: "brand",
  CONFIRMED: "green",
  COMPLETED: "green",
  ACTIVE: "brand",
  HELD: "amber",
  RELEASED: "green",
  REFUNDED: "slate",
  REJECTED: "red",
  CANCELLED: "red",
  DISPUTED: "red",
  IN_PROGRESS: "brand",
  AWARDED: "brand",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge color={STATUS_COLOR[status] ?? "slate"}>{status.replace(/_/g, " ")}</Badge>;
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500" title={`${value} / 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < full ? "" : "text-slate-300"}>
          ★
        </span>
      ))}
      <span className="ml-1 text-xs font-medium text-slate-500">{value.toFixed(1)}</span>
    </span>
  );
}

export function EmptyState({
  title,
  hint,
  icon,
}: {
  title: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 p-12 text-center">
      {icon && <div className="text-brand-500">{icon}</div>}
      <p className="font-semibold text-slate-700">{title}</p>
      {hint && <p className="max-w-sm text-sm text-slate-500">{hint}</p>}
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
