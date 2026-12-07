import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/auth";

const roleDestinations = {
  ADMIN: "/admin/dashboard",
  MANAGEMENT: "/management",
  EMPLOYEE: "/employee/dashboard",
} as const;

export function LoginPage() {
  const { accounts, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("admin@workforge.com");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const issue = login(email, password);
    if (issue) {
      setError(issue);
      return;
    }

    const destination = location.state?.from as string | undefined;
    const account = accounts.find(
      (candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!account) {
      setError("Unable to determine the account role.");
      return;
    }
    navigate(destination ?? roleDestinations[account.role], { replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-700">WorkForge</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Sign in</h1>
          <p className="mt-2 text-sm text-slate-500">Frontend demo authentication for the WorkForge modules.</p>
        </div>
        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm font-semibold text-slate-700">
            Email
            <input
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              value={email}
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Password
            <input
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              value={password}
            />
          </label>
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          <button className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white" type="submit">
            Sign in
          </button>
        </form>
        <p className="mt-5 text-xs leading-5 text-slate-500">
          Demo accounts: admin@workforge.com / admin, manager@workforge.com / manager, employee@workforge.com / employee.
        </p>
      </section>
    </main>
  );
}
