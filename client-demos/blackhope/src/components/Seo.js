import { useEffect } from 'react';
import { brand } from '../config/brand.js';
export function Seo({ title, description, path = '/', image = './images/home/hero.webp', jsonLd }) {
    useEffect(() => {
        const fullTitle = title ? `${title} — ${brand.brandName}` : brand.brandName;
        document.title = fullTitle;
        const origin = brand.siteUrl || window.location.origin;
        const canonical = new URL(path, origin).toString();
        const imageUrl = new URL(image, origin).toString();
        const upsertMeta = (selector, attr, value) => {
            let node = document.head.querySelector(selector);
            if (!node) {
                node = document.createElement('meta');
                document.head.appendChild(node);
            }
            node.setAttribute(attr, value);
        };
        upsertMeta('meta[name="description"]', 'name', 'description');
        document.head.querySelector('meta[name="description"]')?.setAttribute('content', description);
        const props = [['og:title', fullTitle], ['og:description', description], ['og:type', 'website'], ['og:url', canonical], ['og:image', imageUrl], ['twitter:card', 'summary_large_image'], ['twitter:title', fullTitle], ['twitter:description', description], ['twitter:image', imageUrl]];
        props.forEach(([name, content]) => {
            const key = name.startsWith('og:') ? 'property' : 'name';
            let node = document.head.querySelector(`meta[${key}="${name}"]`);
            if (!node) {
                node = document.createElement('meta');
                node.setAttribute(key, name);
                document.head.appendChild(node);
            }
            node.setAttribute('content', content);
        });
        let link = document.head.querySelector('link[rel="canonical"]');
        if (!link) {
            link = document.createElement('link');
            link.rel = 'canonical';
            document.head.appendChild(link);
        }
        link.href = canonical;
        const id = 'blackhope-jsonld';
        document.getElementById(id)?.remove();
        if (jsonLd) {
            const script = document.createElement('script');
            script.id = id;
            script.type = 'application/ld+json';
            script.text = JSON.stringify(jsonLd);
            document.head.appendChild(script);
        }
        return () => { document.getElementById(id)?.remove(); };
    }, [description, image, jsonLd, path, title]);
    return null;
}
