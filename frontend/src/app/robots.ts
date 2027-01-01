import type { MetadataRoute } from 'next';

/**
 * Shop filters, sorting and paging make a near-endless set of URLs (every
 * mix of colours and sizes is its own link). Crawling them rendered the
 * shop hundreds of thousands of times a day and used up the hosting plan,
 * so crawlers keep to the catalogue itself: the shop, its categories and
 * product pages (all listed in the sitemap).
 */
const FILTER_PARAMS = [
  'color',
  'size',
  'minPrice',
  'maxPrice',
  'sort',
  'limit',
  'cols',
  'page',
  'search',
  'featured',
  'sale',
];

/** AI training crawlers: they bring no shoppers, only load. */
const AI_TRAINING_BOTS = [
  'GPTBot',
  'CCBot',
  'ClaudeBot',
  'anthropic-ai',
  'Bytespider',
  'meta-externalagent',
  'Amazonbot',
  'Applebot-Extended',
  'Google-Extended',
  'PetalBot',
];

/** Keeps crawlers on the catalogue and out of personal and checkout pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/account',
          '/cart',
          '/checkout',
          '/login',
          '/register',
          '/orders',
          ...FILTER_PARAMS.map((param) => `/*?*${param}=`),
        ],
      },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: 'https://tbzonline.com/sitemap.xml',
  };
}
