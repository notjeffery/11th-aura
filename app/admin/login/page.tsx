"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await createSupabaseBrowser().auth.signInWithPassword({ email, password });
    if (error) {
      setError("Wrong email or password.");
      setLoading(false);
      return;
    }
    router.replace("/admin/products");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-plum-deep px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <p className="font-display text-2xl text-plum">
          <span className="mr-1 font-script text-3xl text-gold-dark">11th</span>Aura
        </p>
        <h1 className="mt-1 text-sm text-neutral-500">Admin sign in</h1>

        <label className="mt-8 block text-sm text-neutral-700">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-neutral-300 px-4 py-3 text-base outline-none focus:border-gold"
          />
        </label>

        <label className="mt-4 block text-sm text-neutral-700">
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-neutral-300 px-4 py-3 text-base outline-none focus:border-gold"
          />
        </label>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full bg-plum py-3.5 text-sm font-medium text-ivory disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}