import { getCompany } from "../lib/getCompany";
import StorefrontRefresh from "./StorefrontRefresh";

// Only the public API origin and a timestamp are needed by the browser.
function publicOrigin() {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  try {
    const url = new URL(configured || process.env.BACKEND_URL ||
      "https://aware-truth-production-efe58e05.up.railway.app");
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return "";
    if (url.protocol === "https:" && (configured || url.hostname.endsWith(".up.railway.app"))) {
      return url.origin;
    }
    if (process.env.NODE_ENV !== "production" && url.hostname === "localhost") return url.origin;
  } catch { /* Use the server-rendered data. */ }
  return "";
}

export default async function StoreUpdates() {
  const company = await getCompany();
  return <StorefrontRefresh origin={publicOrigin()} companyTime={Date.parse(company.updatedAt ?? "") || 0} />;
}
