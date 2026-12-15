import { supabasePublic } from "./supabase-public";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  fromPriceKobo: number | null;
  inStock: boolean;
};

type Row = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  product_variants: { price_kobo: number; in_stock: boolean }[] | null;
};

const FIELDS = "id, slug, name, description, image_url, product_variants(price_kobo, in_stock)";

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
    fromPriceKobo: prices.length ? Math.min(...prices) : null,
    inStock: available.length > 0,
  };
}

export async function getFeaturedProducts(limit = 4): Promise<ProductCardData[]> {
  const featured = await supabasePublic
    .from("products")
    .select(FIELDS)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (featured.error) {
    console.error(featured.error);
    return [];
  }
  if (featured.data && featured.data.length > 0) {
    return (featured.data as unknown as Row[]).map(toCard);
  }

  // Nothing marked featured yet: show the newest products instead
  const latest = await supabasePublic
    .from("products")
    .select(FIELDS)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (latest.error) {
    console.error(latest.error);
    return [];
  }
  return ((latest.data ?? []) as unknown as Row[]).map(toCard);
}