"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { revalidateSite } from "@/app/admin/actions";

export type AdminAnnouncement = {
  id: string;
  message: string;
  link_url: string | null;
  link_label: string | null;
  is_active: boolean;
  ends_at: string | null;
  created_at: string;
};

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

function status(a: AdminAnnouncement) {
  if (a.ends_at && new Date(a.ends_at) < new Date()) return { label: "Ended", tone: "bg-neutral-200 text-neutral-600" };
  if (a.is_active) return { label: "Live", tone: "bg-green-100 text-green-800" };
  return { label: "Off", tone: "bg-neutral-100 text-neutral-600" };
}

export default function AnnouncementsManager({ items }: { items: AdminAnnouncement[] }) {
  const router = useRouter();
  const supabase = createSupabaseBrowser();

  const [message, setMessage] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showNow, setShowNow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function done() {
    await revalidateSite();
    router.refresh();
    setBusy(false);
  }

  async function turnOffOthers(exceptId?: string) {
    let query = supabase.from("announcements").update({ is_active: false }).eq("is_active", true);
    if (exceptId) query = query.neq("id", exceptId);
    await query;
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return setError("Write a message.");
    setError(null);
    setBusy(true);

    if (showNow) await turnOffOthers();

    const { error: insertError } = await supabase.from("announcements").insert({
      message: message.trim(),
      link_url: linkUrl.trim() || null,
      link_label: linkLabel.trim() || null,
      is_active: showNow,
      ends_at: endDate ? new Date(`${endDate}T23:59:59`).toISOString() : null,
    });

    if (insertError) {
      setError("Couldn't save. Try again.");
      setBusy(false);
      return;
    }
    setMessage("");
    setLinkUrl("");
    setLinkLabel("");
    setEndDate("");
    await done();
  }

  async function toggle(a: AdminAnnouncement) {
    setBusy(true);
    if (!a.is_active) await turnOffOthers(a.id);
    await supabase.from("announcements").update({ is_active: !a.is_active }).eq("id", a.id);
    await done();
  }

  async function remove(a: AdminAnnouncement) {
    if (!window.confirm("Delete this announcement?")) return;
    setBusy(true);
    await supabase.from("announcements").delete().eq("id", a.id);
    await done();
  }

  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={handleCreate} className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="font-display text-xl text-plum">New announcement</h2>

        <label className="mt-4 block text-sm text-neutral-700">
          Message
          <textarea
            rows={2}
            maxLength={160}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={input}
            placeholder="e.g. Free delivery in Lagos this weekend"
          />
          <span className="mt-1 block text-right text-xs text-neutral-400">{message.length}/160</span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-neutral-700">
            Button link (optional)
            <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className={input} placeholder="/shop" />
          </label>
          <label className="block text-sm text-neutral-700">
            Button text (optional)
            <input value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} className={input} placeholder="Shop now" />
          </label>
          <label className="block text-sm text-neutral-700">
            End date (optional)
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={input} />
          </label>
          <label className="flex cursor-pointer items-center gap-3 self-end pb-3 text-sm text-neutral-800">
            <input
              type="checkbox"
              checked={showNow}
              onChange={(e) => setShowNow(e.target.checked)}
              className="h-5 w-5 accent-[#3E1A3D]"
            />
            Show it now
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-5 min-h-11 rounded-full bg-plum px-6 text-sm font-medium text-ivory disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save announcement"}
        </button>
      </form>

      <ul className="space-y-3">
        {items.length === 0 && <li className="text-sm text-neutral-500">No announcements yet.</li>}
        {items.map((a) => {
          const s = status(a);
          return (
            <li key={a.id} className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] ${s.tone}`}>{s.label}</span>
                  <p className="mt-2 text-[15px] text-neutral-800">{a.message}</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {a.link_url ? `Button: ${a.link_label || "Learn more"} → ${a.link_url}` : "No button"}
                    {a.ends_at && ` · Ends ${new Date(a.ends_at).toLocaleDateString("en-NG")}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggle(a)}
                    disabled={busy}
                    className="min-h-10 rounded-full border border-plum px-4 text-sm text-plum disabled:opacity-50"
                  >
                    {a.is_active ? "Turn off" : "Turn on"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(a)}
                    disabled={busy}
                    className="min-h-10 rounded-full px-3 text-sm text-red-600 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}