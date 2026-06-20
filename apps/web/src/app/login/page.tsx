import { redirect } from "next/navigation";
import { prisma } from "@bidbazaar/db";
import { getSessionUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/format";
import { Avatar } from "@/components/ui";
import { Logo } from "@/components/nav";
import { LoginForm } from "./login-form";
import { demoLogin } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ signup?: string }>;
}) {
  if (await getSessionUser()) redirect("/dashboard");
  const { signup } = await searchParams;
  const isSignup = signup === "1";

  const demos = await prisma.user.findMany({
    where: { email: { contains: "@bidbazaar.app" } },
    orderBy: { role: "asc" },
  });

  return (
    <div className="mx-auto grid max-w-4xl gap-8 py-6 md:grid-cols-2">
      <div className="flex flex-col justify-center">
        <Logo />
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-slate-600">
          Sign in with a one-time passcode — no password to remember. New numbers
          create an account automatically.
        </p>

        <LoginForm signup={isSignup} />

        <p className="mt-4 text-center text-sm text-slate-500">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <a href="/login" className="font-semibold text-brand-600">
                Log in
              </a>
            </>
          ) : (
            <>
              New here?{" "}
              <a href="/login?signup=1" className="font-semibold text-brand-600">
                Create an account
              </a>
            </>
          )}
        </p>
      </div>

      {/* Demo accounts */}
      <div className="card p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Try a demo account
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          One-click login to explore each role with seeded data.
        </p>
        <div className="mt-4 space-y-2">
          {demos.map((u) => (
            <form key={u.id} action={demoLogin}>
              <input type="hidden" name="userId" value={u.id} />
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              >
                <Avatar name={u.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800">
                    {u.name}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {ROLE_LABELS[u.role] ?? u.role}
                    {u.companyName ? ` · ${u.companyName}` : ""}
                  </span>
                </span>
                <span className="text-xs font-medium text-brand-600">Log in →</span>
              </button>
            </form>
          ))}
        </div>
      </div>
    </div>
  );
}
