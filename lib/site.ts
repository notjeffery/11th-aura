export const site = {
  name: "11th Aura",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  // TODO: replace with her real handles
  instagram: "https://instagram.com/11thaura",
  x: "https://x.com/11thaura",
};

export function whatsappLink(message = "Hi 11th Aura, I'd like to make an enquiry.") {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
