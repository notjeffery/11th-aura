import { supabasePublic } from "./supabase-public";

export type Announcement = {
  id: string;
  message: string;
  link_url: string | null;
  link_label: string | null;
};

// The database only returns announcements that are switched on and inside their date window
export async function getActiveAnnouncement(): Promise<Announcement | null> {
  const { data, error } = await supabasePublic
    .from("announcements")
    .select("id, message, link_url, link_label")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }
  return (data as Announcement | null) ?? null;
}