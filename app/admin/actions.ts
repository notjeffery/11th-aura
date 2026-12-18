"use server";

import { revalidatePath } from "next/cache";

// Refresh the public site right after an admin change
export async function revalidateSite() {
  revalidatePath("/", "layout");
}