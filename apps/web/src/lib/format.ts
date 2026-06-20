export function money(n: number, currency = "PKR"): string {
  const symbol = currency === "PKR" ? "Rs" : currency === "USD" ? "$" : currency + " ";
  return `${symbol}${Math.round(n).toLocaleString("en-US")}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

export const ROLE_LABELS: Record<string, string> = {
  MEMBER: "Member",
  BUYER: "Buyer",
  SELLER: "Seller",
  REQUESTER: "Service Requester",
  PROFESSIONAL: "Professional",
  ADMIN: "Admin",
};
