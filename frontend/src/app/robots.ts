import type { MetadataRoute } from 'next';

/** Keeps crawlers on the catalogue and out of personal and checkout pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/account', '/cart', '/checkout', '/login', '/register'],
    },
    sitemap: 'https://tbzonline.com/sitemap.xml',
  };
}
