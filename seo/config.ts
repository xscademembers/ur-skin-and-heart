export type PageSeo = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
};

export const SITE_NAME = 'UR Skin & Heart Clinic';

export const SITE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  'https://www.urskinandheartclinic.com';

export const DEFAULT_OG_IMAGE =
  'https://storage.googleapis.com/clientmedia/Ur%20skin%20and%20Heart/ur%20logo.png';

/** Public routes prerendered at build time (text present in HTML for crawlers). */
export const PRERENDER_ROUTES = ['/', '/cardiology', '/blog', '/contact', '/gallery'] as const;

export const PAGE_SEO: Record<string, PageSeo> = {
  '/': {
    path: '/',
    title: 'Dermatology & Aesthetic Care in Visakhapatnam | UR Skin & Heart Clinic',
    description:
      'Advanced dermatology and aesthetic treatments by Dr. Ujwala in Visakhapatnam. Acne, pigmentation, hair loss, lasers, peels, and personalized skin care.',
  },
  '/cardiology': {
    path: '/cardiology',
    title: 'Cardiology & Heart Care in Visakhapatnam | UR Skin & Heart Clinic',
    description:
      'Interventional cardiology with Dr. Rakesh Tumula. ECG, 2D Echo, TMT, Holter, ABPM, and preventive heart care in Visakhapatnam.',
  },
  '/blog': {
    path: '/blog',
    title: 'Health & Wellness Blog | UR Skin & Heart Clinic',
    description:
      'Expert dermatology and cardiology insights, tips, and news from UR Skin & Heart Clinic specialists in Visakhapatnam.',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact & Appointments | UR Skin & Heart Clinic Visakhapatnam',
    description:
      'Book an appointment or reach UR Skin & Heart Clinic on Rama Talkies Road, Visakhapatnam. Call +91 9381040073 or email info@urskinandheart.com.',
  },
  '/gallery': {
    path: '/gallery',
    title: 'Clinic Gallery | UR Skin & Heart Clinic',
    description:
      'Explore facilities and patient moments at UR Skin & Heart Clinic — dermatology and cardiology care in Visakhapatnam.',
  },
  '/login': {
    path: '/login',
    title: 'Admin Login | UR Skin & Heart Clinic',
    description: 'Secure staff login for UR Skin & Heart Clinic.',
    noindex: true,
  },
  '/admin': {
    path: '/admin',
    title: 'Admin Dashboard | UR Skin & Heart Clinic',
    description: 'Clinic administration dashboard.',
    noindex: true,
  },
};

export function getPageSeo(pathname: string): PageSeo {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (PAGE_SEO[path]) return PAGE_SEO[path];

  if (path.startsWith('/blog/')) {
    return {
      path,
      title: `Article | ${SITE_NAME}`,
      description: 'Health article from UR Skin & Heart Clinic specialists in Visakhapatnam.',
    };
  }

  return {
    path,
    title: SITE_NAME,
    description:
      'Premium dermatology and cardiology care in Visakhapatnam. Your skin and heart health, our commitment.',
  };
}

export function absoluteUrl(path: string): string {
  const base = String(SITE_URL).replace(/\/+$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p === '/' ? '/' : p}`;
}
