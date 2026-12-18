// Canonical public URLs must stay consistent across ads, metadata and sitemaps.
export const SITE_URL = "https://www.alshariihaalola.com";

// Both Virgin plans use the same retired Cloudinary asset.
export function localProductImage(src?: string | null): string | undefined {
  if (src?.startsWith("https://res.cloudinary.com/ngfemipv/") &&
      src.split("?")[0].endsWith("/rvwwhqyax9vdkb3blqxc.webp")) {
    return "/virgin-internet.webp";
  }
}
