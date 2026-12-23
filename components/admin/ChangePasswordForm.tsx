"use client";

import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

export default function ChangePasswordForm({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);

    if (next.length < 8) return setError("Use at least 8 characters for the new password.");
    if (next !== confirm) return setError("The new passwords don't match.");
    if (next === current) return setError("Choose a password that's different from the current one.");

    setSaving(true);
    const supabase = createSupabaseBrowser();

    // Check the current password first, so nobody can change it on an unlocked phone
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: current });
    if (signInError) {
      setError("Your current password isn't right.");
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: next });
    setSaving(false);

    if (updateError) {
      setError(
        updateError.message.toLowerCase().includes("weak")
          ? "That password is too easy to guess. Try a longer one."
          : "Couldn't change the password. Please try again."
      );
      return;
    }

    setCurrent("");
    setNext("");
    setConfirm("");
    setDone(true);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-md rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <h2 className="font-display text-xl text-plum">Change password</h2>

      <label className="mt-4 block text-sm text-neutral-700">
        Current password
        <input
          type={show ? "text" : "password"}
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
          autoComplete="current-password"
          className={input}
        />
      </label>

      <label className="mt-4 block text-sm text-neutral-700">
        New password
        <input
          type={show ? "text" : "password"}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          className={input}
        />
        <span className="mt-1 block text-xs text-neutral-500">At least 8 characters. A short phrase is easy to remember.</span>
      </label>

      <label className="mt-4 block text-sm text-neutral-700">
        Confirm new password
        <input
          type={show ? "text" : "password"}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
          className={input}
        />
      </label>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
        <input
          type="checkbox"
          checked={show}
          onChange={(e) => setShow(e.target.checked)}
          className="h-5 w-5 accent-[#3E1A3D]"
        />
        Show passwords
      </label>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {done && (
        <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
          Password changed. Use the new one next time you sign in.
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-5 min-h-12 w-full rounded-full bg-plum text-sm font-medium text-ivory disabled:opacity-60"
      >
        {saving ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}