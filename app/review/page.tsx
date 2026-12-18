import type { Metadata } from "next";
import ReviewForm from "@/components/review/ReviewForm";
import { supabasePublic } from "@/lib/supabase-public";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Leave a review",
  description: "Tell us about your 11th Aura fragrance.",
};

export default async function ReviewPage() {
  const { data } = await supabasePublic.from("products").select("id, name").order("name", { ascending: true });

  return (
    <main className="min-h-screen bg-ivory px-4 pb-20 pt-28 sm:px-6">
      <div className="mx-auto max-w-xl">
        <p className="font-script text-3xl text-gold-dark">Your feedback</p>
        <h1 className="mt-1 font-display text-4xl text-plum sm:text-5xl">Leave a review</h1>
        <p className="mt-3 text-neutral-600">
          Tell us what you think. Reviews appear on the site once we&apos;ve read them.
        </p>
        <div className="mt-8">
          <ReviewForm products={(data ?? []) as { id: string; name: string }[]} />
        </div>
      </div>
    </main>
  );
}