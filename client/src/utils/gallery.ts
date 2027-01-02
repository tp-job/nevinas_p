import type { GalleryItem } from "@/utils/api";

const PLACEHOLDER = "https://placehold.co/800x800?text=Image+Not+Found";

/** The grid's copy of an image; see scripts/build-gallery-thumbs.mjs. */
export const thumbUrl = (img: string): string =>
  img
    .replace("/uploads/images/", "/uploads/thumbs/")
    .replace(/\.\w+$/, ".webp");

/**
 * What to load after `failed` did not: the original, then a placeholder, then
 * nothing. Ending matters, because setting `src` again fires `error` again.
 */
export function nextImageSource(img: string, failed: string): string | null {
  const sources = [...new Set([thumbUrl(img), img, PLACEHOLDER])];
  const index = sources.indexOf(failed);
  return index === -1 ? null : (sources[index + 1] ?? null);
}

/**
 * An image's category id: its own `category`, else the folder it is filed in
 * (`/uploads/images/gallery/bangkok/01.webp` is "bangkok").
 */
export function galleryCategory(item: GalleryItem): string {
  const folder = /\/gallery\/([^/]+)\//.exec(item.img)?.[1];
  return (item.category || folder || "").toLowerCase();
}
