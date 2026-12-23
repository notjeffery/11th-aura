import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm, { type ProductFormData } from "@/components/admin/ProductForm";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const supabase = createSupabaseServer();
  const { data } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, image_url, product_type, gender, scent_family, notes_top, notes_heart, notes_base, is_active, is_new, is_bestseller, is_spotlight, spotlight_tagline, variants:product_variants(size_ml, price_kobo, in_stock)"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (!data) notFound();
  const product = data as unknown as ProductFormData;

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-neutral-500 hover:text-plum">
        ‹ All fragrances
      </Link>
      <h1 className="mt-2 font-display text-3xl text-plum">{product.name}</h1>
      <ProductForm initial={product} />
    </div>
  );
}