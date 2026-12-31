import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products } from '../data/products.js';
import { productMatchesQuery } from '../utils/search.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { Seo } from '../components/Seo.js';
export default function Search() {
    const [params, setParams] = useSearchParams();
    const q = params.get('q') || '';
    const results = useMemo(() => q.trim() ? products.filter((p) => productMatchesQuery(p, q)) : [], [q]);
    return _jsxs(_Fragment, { children: [_jsx(Seo, { title: "Search", description: "Search the BLACKHOPE collection.", path: `/search?q=${encodeURIComponent(q)}` }), _jsxs("section", { className: "search-page", children: [_jsxs("form", { onSubmit: (e) => { e.preventDefault(); const form = new FormData(e.currentTarget); setParams({ q: String(form.get('q') || '') }); }, children: [_jsx("label", { htmlFor: "search-page-input", children: "SEARCH" }), _jsx("input", { id: "search-page-input", name: "q", defaultValue: q, placeholder: "PRODUCT, SKU, CATEGORY" }), _jsx("button", { className: "text-link", children: "SUBMIT" })] }), _jsx("div", { className: "search-page__count", children: q ? `${results.length} RESULTS FOR “${q.toUpperCase()}”` : 'ENTER A SEARCH TERM' })] }), q && _jsx(ProductGrid, { products: results, empty: "NO SEARCH RESULTS", priorityCount: 4 })] });
}
