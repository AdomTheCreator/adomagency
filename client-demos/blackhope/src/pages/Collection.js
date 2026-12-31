import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { adminService } from '../services/admin/AdminService.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { Seo } from '../components/Seo.js';
import { ResponsiveImage } from '../components/ResponsiveImage.js';
export default function Collection() {
    const { slug } = useParams();
    const collection = adminService.getCollections().find((c) => c.slug === slug && c.visible);
    const selected = useMemo(() => adminService.getProducts().filter((product) =>
        product.collection === collection?.title &&
        product.adminStatus !== 'HIDDEN'
    ), [collection]);
    if (!collection)
        return _jsx(Navigate, { to: "/404", replace: true });
    return _jsxs(_Fragment, { children: [_jsx(Seo, { title: collection.title, description: collection.description, path: `/collections/${collection.slug}`, image: collection.image, jsonLd: { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Collections', item: `${window.location.origin}/collections` }, { '@type': 'ListItem', position: 2, name: collection.title, item: window.location.href }] } }), _jsxs("section", { className: "collection-hero", children: [_jsx(ResponsiveImage, { src: collection.image, alt: collection.title, width: "1920", height: "1100" }), _jsxs("div", { children: [_jsx("h1", { children: collection.title }), _jsx("p", { children: collection.subtitle })] })] }), _jsxs("section", { className: "collection-intro", children: [_jsx("p", { children: collection.description }), _jsxs("span", { children: [selected.length, " PIECES"] })] }), _jsx(ProductGrid, { products: selected, priorityCount: 4 })] });
}
