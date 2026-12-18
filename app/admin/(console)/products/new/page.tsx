import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <Link href="/admin/products" className="text-sm text-neutral-500 hover:text-plum">
        ‹ All fragrances
      </Link>
      <h1 className="mt-2 font-display text-3xl text-plum">New fragrance</h1>
      <ProductForm />
    </div>
  );
}