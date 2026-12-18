import AnnouncementsManager, { type AdminAnnouncement } from "@/components/admin/AnnouncementsManager";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function AnnouncementsPage() {
  const supabase = createSupabaseServer();
  const { data } = await supabase
    .from("announcements")
    .select("id, message, link_url, link_label, is_active, ends_at, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl text-plum">Announcements</h1>
      <p className="text-sm text-neutral-500">The live announcement pops up once for each visitor.</p>
      <AnnouncementsManager items={(data ?? []) as AdminAnnouncement[]} />
    </div>
  );
}