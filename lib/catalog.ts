export const GENDERS = [
  { slug: "women", label: "Women", tone: "from-[#7a2d5e] to-plum" },
  { slug: "men", label: "Men", tone: "from-[#2b1f3f] to-plum-deep" },
  { slug: "unisex", label: "Unisex", tone: "from-[#6b4a2b] to-plum" },
] as const;

export const FAMILIES = [
  { slug: "oud", label: "Oud", blurb: "Smoky, rich, long-lasting", tone: "from-[#4a2c18] to-[#1f120a]" },
  { slug: "floral", label: "Floral", blurb: "Rose, jasmine, soft petals", tone: "from-[#b9587d] to-[#6b1f45]" },
  { slug: "fresh", label: "Fresh", blurb: "Citrus, aquatic, clean", tone: "from-[#3f7a7a] to-[#1f3f4a]" },
  { slug: "sweet", label: "Sweet", blurb: "Vanilla, amber, gourmand", tone: "from-[#c08a4a] to-[#6b3f1f]" },
] as const;

export type Gender = (typeof GENDERS)[number]["slug"];
export type Family = (typeof FAMILIES)[number]["slug"];

// Optional tile photos: drop files into public/categories/ and list them here,
// e.g. women: "/categories/women.jpg". Tiles without a photo use a colour gradient.
export const CATEGORY_IMAGES: Partial<Record<Gender | Family, string>> = {};

export function genderLabel(slug?: string | null) {
  return GENDERS.find((g) => g.slug === slug)?.label ?? null;
}

export function familyLabel(slug?: string | null) {
  return FAMILIES.find((f) => f.slug === slug)?.label ?? null;
}