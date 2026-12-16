/**
 * Low-quality image placeholders (LQIP), built at compile time.
 *
 * Returns a tiny WebP (24 px wide, well under 1 KB) as a data URI. The page
 * shows it blurred in the image's exact box while the real image loads, then
 * fades the sharp one in (see components/ui/ProgressiveImage.astro).
 *
 * Works from the original file on disk: Astro gives imported images a
 * non-enumerable `fsPath`. If it is missing (e.g. a remote image) there is no
 * placeholder and the image simply fades in over the box's background.
 */
import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

const WIDTH = 24;
const cache = new Map<string, Promise<string | undefined>>();

export function getLqip(image: ImageMetadata): Promise<string | undefined> {
  const fsPath = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (!fsPath) return Promise.resolve(undefined);
  let pending = cache.get(fsPath);
  if (!pending) {
    pending = sharp(fsPath)
      .resize({ width: WIDTH })
      .webp({ quality: 40, alphaQuality: 40, effort: 6 })
      .toBuffer()
      .then((buffer) => `data:image/webp;base64,${buffer.toString('base64')}`)
      .catch(() => undefined);
    cache.set(fsPath, pending);
  }
  return pending;
}
