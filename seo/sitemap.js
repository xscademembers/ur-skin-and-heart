/**
 * Shared sitemap builder for Express (local) and Vercel API.
 * @param {{ siteUrl?: string, blogIds?: string[] }} opts
 */
export function buildSitemapXml({ siteUrl = 'https://www.urskinandheartclinic.com', blogIds = [] } = {}) {
  const base = String(siteUrl).replace(/\/+$/, '');
  const staticPaths = [
    { path: '/', priority: '1.0' },
    { path: '/cardiology', priority: '0.8' },
    { path: '/blog', priority: '0.8' },
    { path: '/contact', priority: '0.8' },
    { path: '/gallery', priority: '0.8' },
  ];

  const urls = [
    ...staticPaths.map(({ path, priority }) => ({
      loc: `${base}${path === '/' ? '/' : path}`,
      priority,
    })),
    ...blogIds.filter(Boolean).map((id) => ({
      loc: `${base}/blog/${id}`,
      priority: '0.6',
    })),
  ];

  const body = urls
    .map(
      ({ loc, priority }) => `  <url>
    <loc>${loc}</loc>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}
