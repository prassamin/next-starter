import type { MetadataRoute } from 'next';

import { getOrigin } from '@/lib/url';

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority?: number;
}> = [
  {
    path: '/',
    changeFrequency: 'weekly',
    priority: 1,
  },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getOrigin();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${origin}${route.path === '/' ? '' : route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // Fetch and map dynamic routes (e.g. blog posts, products) here when needed.
  return staticEntries;
}
