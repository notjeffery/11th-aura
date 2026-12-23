"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { FAMILIES, GENDERS, TYPES } from "@/lib/catalog";
import { revalidateSite } from "@/app/admin/actions";

const SIZES = [10, 20, 30, 50, 100] as const;
const BUCKET = "product-images";

export type ProductFormData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  product_type: string;
  gender: string;
  scent_family: string | null;
  notes_top: string | null;
  notes_heart: string | null;
  notes_base: string | null;
  is_active: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  is_spotlight: boolean;
  spotlight_tagline: string | null;
  variants: { size_ml: number; price_kobo: number; in_stock: boolean }[];
};

type SizeRow = { size: number; offered: boolean; price: string; inStock: boolean };

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";
const card = "rounded-2xl border border-neutral-200 bg-white p-5";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Shrinks phone photos before upload (max 1400px, JPEG)
async function resizeImage(file: File, max = 1400): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/jpeg", 0.85)
  );
}

function storagePath(url: string | null) {
  if (!url) return null;
  const marker = `/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-5 accent-[#3E1A3D]"
      />
      <span>
        <span className="block text-sm text-neutral-800">{label}</span>
        {hint && <span className="block text-xs text-neutral-500">{hint}</span>}
      </span>
    </label>
  );
}

export default function ProductForm({ initial }: { initial?: ProductFormData }) {
  const router = useRouter();
  const supabase = createSupabaseBrowser();

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial));
  const [showSlug, setShowSlug] = useState(false);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [productType, setProductType] = useState(initial?.product_type ?? "oil");
  const [gender, setGender] = useState(initial?.gender ?? "unisex");
  const [family, setFamily] = useState(initial?.scent_family ?? "");
  const [notesTop, setNotesTop] = useState(initial?.notes_top ?? "");
  const [notesHeart, setNotesHeart] = useState(initial?.notes_heart ?? "");
  const [notesBase, setNotesBase] = useState(initial?.notes_base ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [isNew, setIsNew] = useState(initial?.is_new ?? false);
  const [isBestseller, setIsBestseller] = useState(initial?.is_bestseller ?? false);
  const [isSpotlight, setIsSpotlight] = useState(initial?.is_spotlight ?? false);
  const [tagline, setTagline] = useState(initial?.spotlight_tagline ?? "");
  const [imageUrl, setImageUrl] = useState<string | null>(initial?.image_url ?? null);
  const [sizes, setSizes] = useState<SizeRow[]>(
    SIZES.map((size) => {
      const v = initial?.variants.find((x) => x.size_ml === size);
      return {
        size,
        offered: initial ? Boolean(v) : true,
        price: v ? String(v.price_kobo / 100) : "",
        inStock: v ? v.in_stock : true,
      };
    })
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const linkPreview = slugify(slug || name) || "…";

  function updateSize(size: number, patch: Partial<SizeRow>) {
    setSizes((rows) => rows.map((r) => (r.size === size ? { ...r, ...patch } : r)));
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const blob = await resizeImage(file);
      const path = `products/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      setImageUrl(data.publicUrl);
    } catch (err) {
      console.error(err);
      setError("Photo upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanSlug = slugify(slug || name);
    const offered = sizes.filter((s) => s.offered);

    if (!cleanName) return setError("Add a name.");
    if (!cleanSlug) {
      setShowSlug(true);
      return setError("Add a page link.");
    }
    if (offered.length === 0) return setError("Offer at least one size.");
    for (const s of offered) {
      const price = Number(s.price);
      if (!s.price || !Number.isFinite(price) || price <= 0) {
        return setError(`Add a price for the ${s.size}ml size.`);
      }
    }

    setSaving(true);

    const payload = {
      name: cleanName,
      slug: cleanSlug,
      description: description.trim() || null,
      image_url: imageUrl,
      product_type: productType,
      gender,
      scent_family: family || null,
      notes_top: notesTop.trim() || null,
      notes_heart: notesHeart.trim() || null,
      notes_base: notesBase.trim() || null,
      is_active: isActive,
      is_new: isNew,
      is_bestseller: isBestseller,
      is_spotlight: isSpotlight,
      spotlight_tagline: isSpotlight ? tagline.trim() || null : null,
    };

    try {
      let productId = initial?.id;

      if (productId) {
        const { error: updateError } = await supabase.from("products").update(payload).eq("id", productId);
        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase.from("products").insert(payload).select("id").single();
        if (insertError) throw insertError;
        productId = data.id as string;
      }

      // Save sizes: add/update offered sizes, remove the rest
      const rows = offered.map((s) => ({
        product_id: productId,
        size_ml: s.size,
        price_kobo: Math.round(Number(s.price) * 100),
        in_stock: s.inStock,
      }));
      const { error: variantError } = await supabase
        .from("product_variants")
        .upsert(rows, { onConflict: "product_id,size_ml" });
      if (variantError) throw variantError;

      const removed = sizes.filter((s) => !s.offered).map((s) => s.size);
      if (removed.length) {
        const { error: deleteError } = await supabase
          .from("product_variants")
          .delete()
          .eq("product_id", productId)
          .in("size_ml", removed);
        if (deleteError) throw deleteError;
      }

      // Only one spotlight at a time
      if (isSpotlight) {
        await supabase.from("products").update({ is_spotlight: false }).neq("id", productId).eq("is_spotlight", true);
      }

      // Remove the old photo if it was replaced
      const oldPath = storagePath(initial?.image_url ?? null);
      if (oldPath && initial?.image_url !== imageUrl) {
        await supabase.storage.from(BUCKET).remove([oldPath]);
      }

      await revalidateSite();
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      console.error(err);
      const code = (err as { code?: string }).code;
      if (code === "23505") {
        setShowSlug(true);
        setError("Another fragrance already uses this page link. Change it slightly, e.g. add the size or a number.");
      } else {
        setError("Couldn't save. Check your connection and try again.");
      }
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!initial) return;
    if (!window.confirm(`Delete "${initial.name}"? This can't be undone. To hide it instead, untick "Show on website".`)) {
      return;
    }
    setSaving(true);
    const { error: deleteError } = await supabase.from("products").delete().eq("id", initial.id);
    if (deleteError) {
      setError("Couldn't delete. Try again.");
      setSaving(false);
      return;
    }
    const path = storagePath(initial.image_url);
    if (path) await supabase.storage.from(BUCKET).remove([path]);
    await revalidateSite();
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSave} className="mt-6 space-y-5 pb-28">
      {/* Photo */}
      <section className={card}>
        <h2 className="font-display text-xl text-plum">Photo</h2>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <div className="relative grid aspect-[4/5] w-36 place-items-center overflow-hidden rounded-2xl bg-plum">
            {imageUrl ? (
              <Image src={imageUrl} alt="" fill sizes="144px" className="object-cover" />
            ) : (
              <span className="px-3 text-center text-xs text-ivory/60">No photo yet</span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-plum px-5 text-sm text-plum">
              {uploading ? "Uploading…" : imageUrl ? "Change photo" : "Upload photo"}
              <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} className="sr-only" />
            </label>
            {imageUrl && (
              <button type="button" onClick={() => setImageUrl(null)} className="text-sm text-neutral-500 underline">
                Remove photo
              </button>
            )}
            <p className="max-w-xs text-xs text-neutral-500">Portrait photos look best. Phone photos are resized automatically.</p>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className={card}>
        <h2 className="font-display text-xl text-plum">Details</h2>

        <label className="mt-4 block text-sm text-neutral-700">
          Name
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugEdited) setSlug(slugify(e.target.value));
            }}
            className={input}
            placeholder="e.g. Velvet Oud"
          />
        </label>

        {/* Page link: filled in from the name, hidden unless she taps Edit link */}
        {showSlug ? (
          <label className="mt-4 block text-sm text-neutral-700">
            Page link
            <span className="mt-1 flex items-center rounded-xl border border-neutral-300 bg-white focus-within:border-gold">
              <span className="pl-4 text-base text-neutral-500">/shop/</span>
              <input
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugEdited(true);
                }}
                onBlur={() => setSlug(slugify(slug))}
                className="w-full rounded-xl bg-transparent py-3 pr-4 text-base outline-none"
                aria-label="Page link"
              />
            </span>
            {initial && (
              <span className="mt-1 block text-xs text-amber-700">
                Changing this breaks links you&apos;ve already shared.
              </span>
            )}
          </label>
        ) : (
          <p className="mt-2 text-xs text-neutral-500">
            Page link: /shop/{linkPreview}
            <button
              type="button"
              onClick={() => setShowSlug(true)}
              className="ml-2 text-plum underline underline-offset-2"
            >
              Edit link
            </button>
          </p>
        )}

        <label className="mt-4 block text-sm text-neutral-700">
          Description
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={input}
            placeholder="How it smells, when to wear it, how long it lasts."
          />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block text-sm text-neutral-700">
            Type
            <select value={productType} onChange={(e) => setProductType(e.target.value)} className={input}>
              {TYPES.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.single}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-neutral-700">
            Category
            <select value={gender} onChange={(e) => setGender(e.target.value)} className={input}>
              {GENDERS.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-neutral-700">
            Scent family
            <select value={family} onChange={(e) => setFamily(e.target.value)} className={input}>
              <option value="">Not set</option>
              {FAMILIES.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Notes */}
      <section className={card}>
        <h2 className="font-display text-xl text-plum">Scent notes</h2>
        <p className="text-xs text-neutral-500">Optional. Separate notes with commas.</p>
        <div className="mt-2 grid gap-4 sm:grid-cols-3">
          <label className="block text-sm text-neutral-700">
            Top
            <input value={notesTop} onChange={(e) => setNotesTop(e.target.value)} className={input} placeholder="Bergamot, saffron" />
          </label>
          <label className="block text-sm text-neutral-700">
            Heart
            <input value={notesHeart} onChange={(e) => setNotesHeart(e.target.value)} className={input} placeholder="Rose, jasmine" />
          </label>
          <label className="block text-sm text-neutral-700">
            Base
            <input value={notesBase} onChange={(e) => setNotesBase(e.target.value)} className={input} placeholder="Oud, amber, musk" />
          </label>
        </div>
      </section>

      {/* Sizes & prices */}
      <section className={card}>
        <h2 className="font-display text-xl text-plum">Sizes &amp; prices</h2>
        <p className="text-xs text-neutral-500">Tick the sizes you sell. Prices in naira.</p>
        <div className="mt-4 divide-y divide-neutral-100">
          {sizes.map((s) => (
            <div key={s.size} className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[100px_minmax(0,1fr)_140px]">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-neutral-800">
                <input
                  type="checkbox"
                  checked={s.offered}
                  onChange={(e) => updateSize(s.size, { offered: e.target.checked })}
                  className="h-5 w-5 accent-[#3E1A3D]"
                />
                {s.size}ml
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">₦</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={50}
                  value={s.price}
                  disabled={!s.offered}
                  onChange={(e) => updateSize(s.size, { price: e.target.value })}
                  className="w-full rounded-xl border border-neutral-300 py-3 pl-9 pr-3 text-base outline-none focus:border-gold disabled:bg-neutral-100 disabled:text-neutral-400"
                  placeholder="0"
                  aria-label={`${s.size}ml price`}
                />
              </div>
              <label className="col-span-2 flex cursor-pointer items-center gap-2 text-sm text-neutral-700 sm:col-span-1">
                <input
                  type="checkbox"
                  checked={s.inStock}
                  disabled={!s.offered}
                  onChange={(e) => updateSize(s.size, { inStock: e.target.checked })}
                  className="h-5 w-5 accent-[#3E1A3D]"
                />
                In stock
              </label>
            </div>
          ))}
        </div>
      </section>

      {/* Visibility */}
      <section className={card}>
        <h2 className="font-display text-xl text-plum">On the website</h2>
        <div className="mt-2 divide-y divide-neutral-100">
          <Toggle label="Show on website" hint="Untick to hide it without deleting." checked={isActive} onChange={setIsActive} />
          <Toggle label="New arrival" hint="Appears in the New arrivals tab." checked={isNew} onChange={setIsNew} />
          <Toggle label="Best seller" hint="Appears in the Best sellers tab." checked={isBestseller} onChange={setIsBestseller} />
          <Toggle
            label="Spotlight"
            hint="Featured large on the homepage. Only one at a time."
            checked={isSpotlight}
            onChange={setIsSpotlight}
          />
        </div>
        {isSpotlight && (
          <label className="mt-3 block text-sm text-neutral-700">
            Spotlight tagline
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={140}
              className={input}
              placeholder="One line that sells it"
            />
          </label>
        )}
      </section>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          {initial ? (
            <button type="button" onClick={handleDelete} disabled={saving} className="text-sm text-red-600 disabled:opacity-50">
              Delete
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={saving || uploading}
            className="min-h-12 rounded-full bg-plum px-8 text-sm font-medium text-ivory disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save fragrance"}
          </button>
        </div>
      </div>
    </form>
  );
}