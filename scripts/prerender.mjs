import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const serverEntry = path.join(distDir, 'server', 'entry-server.js');
const siteUrl = (process.env.VITE_SITE_URL || 'https://www.urskinandheartclinic.com').replace(/\/+$/, '');

const routes = ['/', '/cardiology', '/blog', '/contact', '/gallery'];

const PAGE_SEO = {
  '/': {
    title: 'Dermatology & Aesthetic Care in Visakhapatnam | UR Skin & Heart Clinic',
    description:
      'Advanced dermatology and aesthetic treatments by Dr. Ujwala in Visakhapatnam. Acne, pigmentation, hair loss, lasers, peels, and personalized skin care.',
  },
  '/cardiology': {
    title: 'Cardiology & Heart Care in Visakhapatnam | UR Skin & Heart Clinic',
    description:
      'Interventional cardiology with Dr. Rakesh Tumula. ECG, 2D Echo, TMT, Holter, ABPM, and preventive heart care in Visakhapatnam.',
  },
  '/blog': {
    title: 'Health & Wellness Blog | UR Skin & Heart Clinic',
    description:
      'Expert dermatology and cardiology insights, tips, and news from UR Skin & Heart Clinic specialists in Visakhapatnam.',
  },
  '/contact': {
    title: 'Contact & Appointments | UR Skin & Heart Clinic Visakhapatnam',
    description:
      'Book an appointment or reach UR Skin & Heart Clinic on Rama Talkies Road, Visakhapatnam. Call +91 9381040073 or email info@urskinandheart.com.',
  },
  '/gallery': {
    title: 'Clinic Gallery | UR Skin & Heart Clinic',
    description:
      'Explore facilities and patient moments at UR Skin & Heart Clinic — dermatology and cardiology care in Visakhapatnam.',
  },
};

const DEFAULT_OG_IMAGE =
  'https://storage.googleapis.com/clientmedia/Ur%20skin%20and%20Heart/ur%20logo.png';

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function setMetaByName(html, name, content) {
  const re = new RegExp(`<meta\\s+name=["']${name}["']\\s+content=["'][\\s\\S]*?["']\\s*/?>`, 'i');
  const tag = `<meta name="${name}" content="${content}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

function setMetaByProperty(html, property, content) {
  const re = new RegExp(`<meta\\s+property=["']${property}["']\\s+content=["'][\\s\\S]*?["']\\s*/?>`, 'i');
  const tag = `<meta property="${property}" content="${content}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

function setCanonical(html, href) {
  const re = /<link\s+rel=["']canonical["']\s+href=["'][\s\S]*?["']\s*\/?>/i;
  const tag = `<link rel="canonical" href="${href}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

function applyHead(html, route) {
  const seo = PAGE_SEO[route] || PAGE_SEO['/'];
  const url = `${siteUrl}${route === '/' ? '/' : route}`;
  const title = escapeAttr(seo.title);
  const description = escapeAttr(seo.description);
  const ogImage = escapeAttr(DEFAULT_OG_IMAGE);

  let out = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  out = setMetaByName(out, 'description', description);
  out = setMetaByName(out, 'robots', 'index, follow');
  out = setCanonical(out, url);
  out = setMetaByProperty(out, 'og:type', 'website');
  out = setMetaByProperty(out, 'og:site_name', 'UR Skin &amp; Heart Clinic');
  out = setMetaByProperty(out, 'og:title', title);
  out = setMetaByProperty(out, 'og:description', description);
  out = setMetaByProperty(out, 'og:url', url);
  out = setMetaByProperty(out, 'og:image', ogImage);
  out = setMetaByName(out, 'twitter:card', 'summary_large_image');
  out = setMetaByName(out, 'twitter:title', title);
  out = setMetaByName(out, 'twitter:description', description);
  out = setMetaByName(out, 'twitter:image', ogImage);
  return out;
}

function writeRobotsTxt() {
  const content = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login

Sitemap: ${siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), content);
  console.log('Wrote robots.txt');
}

async function main() {
  if (!fs.existsSync(distDir)) {
    throw new Error(`Missing dist at ${distDir}. Run vite build first.`);
  }
  if (!fs.existsSync(serverEntry)) {
    throw new Error(`Missing SSR bundle at ${serverEntry}.`);
  }

  const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
  if (!/<div id="root"><\/div>/.test(template) && !template.includes('<!--app-html-->')) {
    throw new Error('index.html is missing an empty #root mount point for prerender injection.');
  }

  const { render } = await import(pathToFileURL(serverEntry).href);

  for (const route of routes) {
    const appHtml = render(route);
    let html = template.includes('<!--app-html-->')
      ? template.replace('<!--app-html-->', appHtml)
      : template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
    html = applyHead(html, route);

    const outPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\//, ''), 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html);
    console.log(`Prerendered ${route} -> ${path.relative(root, outPath)}`);
  }

  writeRobotsTxt();
  // Ensure a static sitemap.xml is always in dist (Google fetches this path).
  const publicSitemap = path.join(root, 'public', 'sitemap.xml');
  if (fs.existsSync(publicSitemap)) {
    fs.copyFileSync(publicSitemap, path.join(distDir, 'sitemap.xml'));
    console.log('Copied sitemap.xml to dist');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
