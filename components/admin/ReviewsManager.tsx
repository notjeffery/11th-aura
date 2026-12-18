"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { resizeImage } from "@/lib/resize-image";
import { revalidateSite } from "@/app/admin/actions";

const BUCKET = "product-images";

export type AdminReview = {
  id: string;
  name: string;
  message: string;
  rating: number | null;
  photo_url: string | null;
  is_approved: boolean;
  is_verified: boolean;
  created_at: string;
  product: { id: string; name: string } | null;
};

type ProductOption = { id: string; name: string };

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

function storagePath(url: string | null) {
  if (!url) return null;
  const marker = `/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

function Stars({ rating }: { rating: number | null }) {
  if (!rating) return null;
  return (
    <span className="text-gold" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}
      <span className="text-gold/30">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

export default function ReviewsManager({ reviews, products }: { reviews: AdminReview[]; products: ProductOption[] }) {
  const router = useRouter();
  const supabase = createSupabaseBrowser();

  const pending = reviews.filter((r) => !r.is_approved);
  const published = reviews.filter((r) => r.is_approved);
  const [tab, setTab] = useState<"pending" | "published">(pending.length ? "pending" : "published");
  const list = tab === "pending" ? pending : published;

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [productId, setProductId] = useState("");
  const [verified, setVerified] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function done() {
    await revalidateSite();
    router.refresh();
    setBusy(false);
  }

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const blob = await resizeImage(file, 300);
      const path = `reviews/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (uploadError) throw uploadError;
      setPhotoUrl(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    } catch (err) {
      console.error(err);
      setError("Photo upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || message.trim().length < 3) return setError("Add a name and the review.");
    setBusy(true);
    setError(null);
    const { error: insertError } = await supabase.from("testimonials").insert({
      name: name.trim(),
      message: message.trim(),
      rating,
      product_id: productId || null,
      is_verified: verified,
      is_approved: true,
      photo_url: photoUrl,
    });
    if (insertError) {
      console.error(insertError);
      setError("Couldn't save. Try again.");
      setBusy(false);
      return;
    }
    setName("");
    setMessage("");
    setRating(5);
    setProductId("");
    setVerified(true);
    setPhotoUrl(null);
    setShowForm(false);
    setTab("published");
    await done();
  }

  async function update(r: AdminReview, patch: Partial<Pick<AdminReview, "is_approved" | "is_verified">>) {
    setBusy(true);
    await supabase.from("testimonials").update(patch).eq("id", r.id);
    await done();
  }

  async function remove(r: AdminReview) {
    if (!window.confirm(`Delete the review from ${r.name}?`)) return;
    setBusy(true);
    await supabase.from("testimonials").delete().eq("id", r.id);
    const path = storagePath(r.photo_url);
    if (path) await supabase.storage.from(BUCKET).remove([path]);
    await done();
  }

  return (
    <div className="mt-6 space-y-6">
      {showForm ? (
        <form onSubmit={handleAdd} className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="font-display text-xl text-plum">Add a review</h2>
          <p className="text-xs text-neutral-500">For reviews customers sent you on WhatsApp or Instagram.</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-neutral-700">
              Customer name
              <input value={name} onChange={(e) => setName(e.target.value)} className={input} />
            </label>
            <label className="block text-sm text-neutral-700">
              Fragrance (optional)
              <select value={productId} onChange={(e) => setProductId(e.target.value)} className={input}>
                <option value="">Not specific</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 block text-sm text-neutral-700">
            Review
            <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={input} />
          </label>

          <div className="mt-4 flex flex-wrap items-center gap-6">
            <label className="text-sm text-neutral-700">
              Rating
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="ml-2 min-h-10 rounded-full border border-neutral-300 bg-white px-3 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} star{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="h-5 w-5 accent-[#3E1A3D]"
              />
              Verified customer (they bought from you)
            </label>
          </div>

          <div className="mt-4 flex items-center gap-3">
            {photoUrl && (
              <Image src={photoUrl} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
            )}
            <label className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-neutral-300 px-4 text-sm text-neutral-700">
              {uploading ? "Uploading…" : photoUrl ? "Change photo" : "Add photo (optional)"}
              <input type="file" accept="image/*" onChange={handlePhoto} disabled={uploading} className="sr-only" />
            </label>
            {photoUrl && (
              <button type="button" onClick={() => setPhotoUrl(null)} className="text-sm text-neutral-500 underline">
                Remove
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-neutral-500">Only add a customer&apos;s photo if they&apos;re happy for it to be shown.</p>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={busy || uploading}
              className="min-h-11 rounded-full bg-plum px-6 text-sm font-medium text-ivory disabled:opacity-60"
            >
              {busy ? "Saving…" : "Publish review"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="min-h-11 px-3 text-sm text-neutral-500">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex min-h-11 items-center rounded-full bg-plum px-5 text-sm font-medium text-ivory"
        >
          + Add a review
        </button>
      )}

      <div className="flex gap-2">
        {(
          [
            { key: "pending", label: `Waiting for approval (${pending.length})` },
            { key: "published", label: `On the website (${published.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm ${
              tab === t.key ? "border-plum bg-plum text-ivory" : "border-neutral-300 bg-white text-plum"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {list.length === 0 && (
          <li className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
            {tab === "pending" ? "No new reviews to approve." : "No reviews on the website yet."}
          </li>
        )}
        {list.map((r) => (
          <li key={r.id} className="rounded-2xl border border-neutral-200 bg-white p-4">
            <div className="flex items-start gap-3">
              {r.photo_url ? (
                <Image src={r.photo_url} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-plum font-display text-lg text-gold-light">
                  {r.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg text-plum">{r.name}</p>
                <p className="text-xs text-neutral-500">
                  <Stars rating={r.rating} />
                  {r.product && ` · ${r.product.name}`}
                  {` · ${new Date(r.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}`}
                  {r.is_verified && <span className="text-gold-dark"> · Verified customer</span>}
                </p>
                <p className="mt-2 whitespace-pre-line text-[15px] text-neutral-800">{r.message}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-neutral-100 pt-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => update(r, { is_approved: !r.is_approved })}
                className={`min-h-10 rounded-full px-4 text-sm disabled:opacity-50 ${
                  r.is_approved ? "border border-neutral-300 text-neutral-700" : "bg-plum text-ivory"
                }`}
              >
                {r.is_approved ? "Hide from website" : "Approve"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => update(r, { is_verified: !r.is_verified })}
                className="min-h-10 rounded-full border border-neutral-300 px-4 text-sm text-neutral-700 disabled:opacity-50"
              >
                {r.is_verified ? "Remove verified label" : "Mark as verified"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => remove(r)}
                className="min-h-10 rounded-full px-3 text-sm text-red-600 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}