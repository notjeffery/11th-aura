import { supabasePublic } from "./supabase-public";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  product_type: string;
  gender: string | null;
  scent_family: string | null;
  fromPriceKobo: number | null;
  inStock: boolean;
};

export type SpotlightData = ProductCardData & {
  tagline: string | null;
  notes: { top: string | null; heart: string | null; base: string | null };
};

export type ShopSort = "featured" | "newest" | "price-asc" | "price-desc";

type Row = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  product_type: string;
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
  "id, slug, name, description, image_url, product_type, gender, scent_family, product_variants(price_kobo, in_stock)";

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
    product_type: row.product_type,
    gender: row.gender,
    scent_family: row.scent_family,
    fromPriceKobo: prices.length ? Math.min(...prices) : null,
    inStock: available.length > 0,
  };
}

// Perfume oils first (her main product), keeping the existing order within each group
function oilsFirst(cards: ProductCardData[]) {
  return [...cards.filter((c) => c.product_type === "oil"), ...cards.filter((c) => c.product_type !== "oil")];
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
  return oilsFirst(((data ?? []) as unknown as Row[]).map(toCard));
}

// Shop page: filter by type, category and scent family, then sort
export async function getShopProducts(
  opts: { type?: string; gender?: string; family?: string; sort?: ShopSort } = {}
): Promise<ProductCardData[]> {
  let query = supabasePublic.from("products").select(CARD_FIELDS);
  if (opts.type) query = query.eq("product_type", opts.type);
  if (opts.gender) query = query.eq("gender", opts.gender);
  if (opts.family) query = query.eq("scent_family", opts.family);

  const ordered =
    opts.sort === "newest"
      ? query.order("created_at", { ascending: false })
      : query.order("sort_order", { ascending: true }).order("created_at", { ascending: false });

  const { data, error } = await ordered;
  if (error) {
    console.error(error);
    return [];
  }

  let cards = ((data ?? []) as unknown as Row[]).map(toCard);
  if (!opts.sort || opts.sort === "featured") cards = oilsFirst(cards);
  const price = (p: ProductCardData) => p.fromPriceKobo ?? Number.POSITIVE_INFINITY;

  if (opts.sort === "price-asc") cards.sort((a, b) => price(a) - price(b));
  if (opts.sort === "price-desc") cards.sort((a, b) => (b.fromPriceKobo ?? -1) - (a.fromPriceKobo ?? -1));

  // Sold-out fragrances always go to the end
  return [...cards.filter((c) => c.inStock), ...cards.filter((c) => !c.inStock)];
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

export type CategoryShowcase = {
  counts: Record<string, number>; // products per category and per scent family
  decks: Record<string, ProductCardData[]>; // photo decks per category (women, men, unisex)
  familyImages: Record<string, string>; // one photo per scent family, for the scent tiles
};

// "Shop by category": counts, plus product photos for the swipeable decks
export async function getCategoryShowcase(deckSize = 8): Promise<CategoryShowcase> {
  const empty: CategoryShowcase = { counts: {}, decks: {}, familyImages: {} };
  const { data, error } = await supabasePublic
    .from("products")
    .select(CARD_FIELDS)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return empty;
  }

  const cards = oilsFirst(((data ?? []) as unknown as Row[]).map(toCard));
  const ordered = [...cards.filter((c) => c.inStock), ...cards.filter((c) => !c.inStock)];
  const result = empty;

  for (const c of ordered) {
    if (c.gender) result.counts[c.gender] = (result.counts[c.gender] ?? 0) + 1;
    if (c.scent_family) result.counts[c.scent_family] = (result.counts[c.scent_family] ?? 0) + 1;
    if (!c.image_url) continue;

    if (c.gender) {
      const deck = (result.decks[c.gender] ??= []);
      if (deck.length < deckSize) deck.push(c);
    }
    if (c.scent_family && !result.familyImages[c.scent_family]) {
      result.familyImages[c.scent_family] = c.image_url;
    }
  }
  return result;
}

export type ProductVariant = { id: string; size_ml: number; price_kobo: number; in_stock: boolean };

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  product_type: string;
  gender: string | null;
  scent_family: string | null;
  notes: { top: string | null; heart: string | null; base: string | null };
  variants: ProductVariant[];
};

type DetailRow = Omit<ProductDetail, "notes" | "variants"> & {
  notes_top: string | null;
  notes_heart: string | null;
  notes_base: string | null;
  variants: ProductVariant[] | null;
};

// Product page: one fragrance with all its sizes
export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const { data, error } = await supabasePublic
    .from("products")
    .select(
      "id, slug, name, description, image_url, product_type, gender, scent_family, notes_top, notes_heart, notes_base, variants:product_variants(id, size_ml, price_kobo, in_stock)"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }
  if (!data) return null;

  const row = data as unknown as DetailRow;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    image_url: row.image_url,
    product_type: row.product_type,
    gender: row.gender,
    scent_family: row.scent_family,
    notes: { top: row.notes_top, heart: row.notes_heart, base: row.notes_base },
    variants: [...(row.variants ?? [])].sort((a, b) => a.size_ml - b.size_ml),
  };
}

// "You may also like": same category, same scent family first
export async function getRelatedProducts(product: ProductDetail, limit = 4): Promise<ProductCardData[]> {
  let query = supabasePublic.from("products").select(CARD_FIELDS).neq("id", product.id);
  if (product.gender) query = query.eq("gender", product.gender);

  const { data, error } = await query.order("sort_order", { ascending: true }).limit(12);
  if (error) {
    console.error(error);
    return [];
  }

  const cards = ((data ?? []) as unknown as Row[]).map(toCard);
  const sameFamily = cards.filter((c) => product.scent_family && c.scent_family === product.scent_family);
  const others = cards.filter((c) => !sameFamily.includes(c));
  return [...sameFamily, ...others].filter((c) => c.inStock).slice(0, limit);
}