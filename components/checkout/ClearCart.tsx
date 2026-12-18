"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

// Empties the bag once an order is paid
export default function ClearCart() {
  const clear = useCart((s) => s.clear);
  useEffect(() => {
    clear();
  }, [clear]);
  return null;
}