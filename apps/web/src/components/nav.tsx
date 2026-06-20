import Link from "next/link";
import { Gavel, LogOut } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { logout } from "@/lib/session-actions";
import { Avatar } from "./ui";

// Every signed-in member can buy, sell, request services and bid.
const MEMBER_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/seller", label: "Sell" },
  { href: "/services", label: "Services" },
  { href: "/orders", label: "Orders" },
];

export async function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-sm">
        <Gavel className="h-5 w-5" />
      </span>
      <span className="text-lg font-extrabold tracking-tight">
        Bid<span className="text-brand-600">Bazaar</span>
      </span>
    </Link>
  );
}

export async function Nav() {
  const user = await getSessionUser();
  const isAdmin = user?.role === "ADMIN";
  const links = user
    ? [...MEMBER_LINKS, ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : [])]
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {user && (
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                Dashboard
              </Link>
            )}
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden text-right sm:block">
                <div className="text-sm font-semibold leading-tight text-slate-800">
                  {user.name}
                </div>
                <div className="text-xs text-slate-500">{isAdmin ? "Admin" : "Member"}</div>
              </div>
              <Avatar name={user.name} />
              <form action={logout}>
                <button
                  type="submit"
                  className="btn-ghost px-2.5"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                Log in
              </Link>
              <Link href="/login?signup=1" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
