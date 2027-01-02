/**
 * Writes a 600px square thumbnail for every gallery image, for the grid on
 * /work/gallery. The lightbox keeps using the original.
 *
 *   public/uploads/images/<path>.<ext>  ->  public/uploads/thumbs/<path>.webp
 *
 * Thumbnails sit outside images/ so that the server's `sync:gallery` does not
 * list them as pictures of their own. Run `npm run gallery:thumbs` after adding
 * images and commit the result; an image without one falls back to the original.
 */
import { mkdirSync, readdirSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const uploads = join(dirname(fileURLToPath(import.meta.url)), '../public/uploads');
const images = join(uploads, 'images');
const thumbs = join(uploads, 'thumbs');

const files = readdirSync(images, { recursive: true }).filter((f) =>
  /\.(jpe?g|png|webp|gif)$/i.test(f),
);

for (const file of files) {
  const out = join(thumbs, file.slice(0, -extname(file).length) + '.webp');
  mkdirSync(dirname(out), { recursive: true });
  // Square and centre-cropped, which is what the grid's object-cover shows.
  await sharp(join(images, file)).rotate().resize(600, 600).webp({ quality: 74 }).toFile(out);
}

console.log(`${files.length} thumbnails in ${relative(process.cwd(), thumbs)}`);
