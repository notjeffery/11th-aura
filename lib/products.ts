import { supabasePublic } from "./supabase-public";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  gender: string | null;
  scent_family: string | null;
  fromPriceKobo: number | null;
  inStock: boolean;
};

export type SpotlightData = ProductCardData & {
  tagline: string | null;
  notes: { top: string | null; heart: string | null; base: string | null };
};

type Row = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  gender: string | null;
  scent_family: string | null;
  product_variants: { price_kobo: number; in_stock: boolean }[] | null;
};

type SpotlightRow = Row & {
  spotlight_tagline: string | null;
  notes_top: string | null;
  notes_heart: string | null;
  notes_base: string | null;
};

const CARD_FIELDS =
  "id, slug, name, description, image_url, gender, scent_family, product_variants(price_kobo, in_stock)";

function toCard(row: Row): ProductCardData {
  const variants = row.product_variants ?? [];
  const available = variants.filter((v) => v.in_stock);
  const prices = (available.length ? available : variants).map((v) => v.price_kobo);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    image_url: row.image_url,
    gender: row.gender,
    scent_family: row.scent_family,
    fromPriceKobo: prices.length ? Math.min(...prices) : null,
    inStock: available.length > 0,
  };
}

export async function getProducts(
  opts: { flag?: "is_new" | "is_bestseller"; limit?: number } = {}
): Promise<ProductCardData[]> {
  let query = supabasePublic.from("products").select(CARD_FIELDS);
  if (opts.flag) query = query.eq(opts.flag, true);

  const { data, error } = await query
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 12);

  if (error) {
    console.error(error);
    return [];
  }
  return ((data ?? []) as unknown as Row[]).map(toCard);
}

export async function getSpotlight(): Promise<SpotlightData | null> {
  const { data, error } = await supabasePublic
    .from("products")
    .select(`${CARD_FIELDS}, spotlight_tagline, notes_top, notes_heart, notes_base`)
    .eq("is_spotlight", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }
  if (!data) return null;

  const row = data as unknown as SpotlightRow;
  return {
    ...toCard(row),
    tagline: row.spotlight_tagline,
    notes: { top: row.notes_top, heart: row.notes_heart, base: row.notes_base },
  };
}

// Product counts per category, for the "Shop by" tiles
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabasePublic.from("products").select("gender, scent_family");
  if (error) {
    console.error(error);
    return {};
  }
  const counts: Record<string, number> = {};
  for (const row of (data ?? []) as { gender: string | null; scent_family: string | null }[]) {
    if (row.gender) counts[row.gender] = (counts[row.gender] ?? 0) + 1;
    if (row.scent_family) counts[row.scent_family] = (counts[row.scent_family] ?? 0) + 1;
  }
  return counts;
}