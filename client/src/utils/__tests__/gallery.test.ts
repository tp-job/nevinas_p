import { describe, expect, it } from 'vitest';
import { galleryCategory, nextImageSource, thumbUrl } from '../gallery';

const img = '/uploads/images/gallery/first/000002.webp';

describe('nextImageSource', () => {
  it('tries the original, then a placeholder, then stops', () => {
    const tried = [thumbUrl(img)];
    for (let next = nextImageSource(img, tried[0]); next; next = nextImageSource(img, next)) {
      tried.push(next);
      expect(tried.length).toBeLessThan(5);
    }
    expect(tried).toHaveLength(3);
    expect(tried[1]).toBe(img);
  });

  it('stops for an image that has no separate thumbnail', () => {
    const plain = '/elsewhere/a.webp';
    const placeholder = nextImageSource(plain, plain);
    expect(placeholder).toMatch(/placehold/);
    expect(nextImageSource(plain, placeholder!)).toBeNull();
  });
});

describe('galleryCategory', () => {
  it('prefers the explicit category over the folder, in any case', () => {
    expect(galleryCategory({ id: '1', img, category: 'Bangkok' })).toBe('bangkok');
    expect(galleryCategory({ id: '1', img: '/uploads/images/gallery/Travel/a.webp' })).toBe('travel');
  });

  it('does not read the "gallery" path segment itself as a category', () => {
    expect(galleryCategory({ id: '1', img })).toBe('first');
    expect(galleryCategory({ id: '1', img: '/uploads/images/123.png' })).toBe('');
  });
});
