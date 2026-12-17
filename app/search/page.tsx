import { Suspense } from "react";
import StoreUpdates from "../components/StoreUpdates";
import SearchClient from "./SearchClient";

export default function SearchPage() {
  return (
    <Suspense>
      <StoreUpdates />
      <SearchClient />
    </Suspense>
  );
}
