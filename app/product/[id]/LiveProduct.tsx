"use client";

import type { ComponentProps } from "react";
import { useLiveProduct } from "../../lib/storefrontLive";
import ProductPageClient from "./ProductPageClient";

export default function LiveProduct(props: ComponentProps<typeof ProductPageClient>) {
  const product = useLiveProduct(props.initialProduct);
  return <ProductPageClient {...props} key={product?.updatedAt ?? props.id} initialProduct={product} />;
}
