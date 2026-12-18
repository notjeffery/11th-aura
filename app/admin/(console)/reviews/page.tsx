import ReviewsManager, { type AdminReview } from "@/components/admin/ReviewsManager";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function ReviewsPage() {
  const supabase = createSupabaseServer();
  const [{ data: reviews }, { data: products }] = await Promise.all([
    supabase
      .from("testimonials")
      .select("id, name, message, rating, photo_url, is_approved, is_verified, created_at, product:products(id, name)")
      .order("created_at", { ascending: false }),
    supabase.from("products").select("id, name").order("name", { ascending: true }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl text-plum">Reviews</h1>
      <p className="text-sm text-neutral-500">
        Reviews customers send from the website wait here until you approve them. The six newest approved reviews
        show on the homepage.
      </p>
      <ReviewsManager
        reviews={(reviews ?? []) as unknown as AdminReview[]}
        products={(products ?? []) as { id: string; name: string }[]}
      />
    </div>
  );
}