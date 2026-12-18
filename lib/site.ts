export const site = {
  name: "11th Aura",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  // TODO: replace with her real handles (keep the link and the handle in sync)
  instagram: "https://instagram.com/11thaura",
  instagramHandle: "@11thaura",
  x: "https://x.com/11thaura",
  xHandle: "@11thaura",
};

export function whatsappLink(message = "Hi 11th Aura, I'd like to make an enquiry.") {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// 2348012345678 -> +234 801 234 5678
export function whatsappDisplay() {
  const n = site.whatsappNumber.replace(/\D/g, "");
  if (n.startsWith("234") && n.length === 13) {
    return `+234 ${n.slice(3, 6)} ${n.slice(6, 9)} ${n.slice(9)}`;
  }
  return n ? `+${n}` : "";
}