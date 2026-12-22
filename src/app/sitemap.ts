import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://smm.hagaaty.pro';

  const publicRoutes = [
    '/',
    '/services',
    '/blog',
    '/agency-accounts',
    '/login',
    '/signup',
    '/privacy-policy',
    '/terms-of-service',
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/' ? 'daily' : 'weekly',
    priority: route === '/' ? 1.0 : 0.8,
  }));
}
