"use client";

import type { ComponentProps } from "react";
import ProductPageClient from "./ProductPageClient";

export default function LiveProduct(props: ComponentProps<typeof ProductPageClient>) {
  const product = props.initialProduct;
  return <ProductPageClient {...props} key={product?.updatedAt ?? props.id} initialProduct={product} />;
}
