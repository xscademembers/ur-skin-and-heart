import React, { useEffect } from 'react';
import { absoluteUrl, DEFAULT_OG_IMAGE, getPageSeo, SITE_NAME } from '../seo/config';

type SeoHeadProps = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noindex?: boolean;
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  path,
  image,
  noindex,
}) => {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const pathname = path || window.location.pathname;
    const defaults = getPageSeo(pathname);
    const finalTitle = title || defaults.title;
    const finalDescription = description || defaults.description;
    const finalNoindex = noindex ?? defaults.noindex ?? false;
    const url = absoluteUrl(pathname);
    const ogImage = image || DEFAULT_OG_IMAGE;

    document.title = finalTitle;
    upsertMeta('name', 'description', finalDescription);
    upsertMeta('name', 'robots', finalNoindex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', url);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:title', finalTitle);
    upsertMeta('property', 'og:description', finalDescription);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', ogImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', finalTitle);
    upsertMeta('name', 'twitter:description', finalDescription);
    upsertMeta('name', 'twitter:image', ogImage);
  }, [title, description, path, image, noindex]);

  return null;
};
