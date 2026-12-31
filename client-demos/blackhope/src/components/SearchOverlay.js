import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { products } from '../data/products.js';
import { productMatchesQuery } from '../utils/search.js';
import { ProductCard } from './ProductCard.js';
import { OverlayPanel } from './OverlayPanel.js';
import { useUI } from '../store/UIContext.js';

const quickLinks = [
    {
        title: 'COLLECTIONS',
        items: [
            ['WOMEN', '/women'],
            ['MEN', '/men'],
            ['FOOTWEAR', '/footwear'],
            ['NEW ARRIVALS', '/new']
        ]
    },
    {
        title: 'HIGHLIGHTS',
        items: [
            ['COLLECTION 001', '/collections/collection-001'],
            ['BLACK FORM', '/collections/black-form'],
            ['FOOTWEAR STUDY', '/collections/footwear-study'],
            ['VIEW ALL COLLECTIONS', '/collections']
        ]
    }
];

export function SearchOverlay() {
    const { overlay, close } = useUI();
    const [query, setQuery] = useState('');
    const navigate = useNavigate();
    const results = useMemo(() => query.trim() ? products.filter((p) => productMatchesQuery(p, query)).slice(0, 4) : [], [query]);
    const submit = () => {
        if (!query.trim()) return;
        close();
        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    };
    const closeSearch = () => {
        setQuery('');
        close();
    };
    return _jsxs(OverlayPanel, {
        open: overlay === 'search',
        onClose: closeSearch,
        side: "top",
        label: "Search",
        className: "search-overlay search-overlay--editorial",
        children: [
            _jsxs("div", {
                className: "search-overlay__top",
                children: [
                    _jsx("label", { className: "sr-only", htmlFor: "global-search", children: "Search products" }),
                    _jsx("input", {
                        id: "global-search",
                        type: "search",
                        inputMode: "search",
                        enterKeyHint: "search",
                        autoComplete: "off",
                        autoCorrect: "off",
                        spellCheck: false,
                        autoFocus: true,
                        value: query,
                        onChange: (e) => setQuery(e.target.value),
                        onKeyDown: (e) => { if (e.key === 'Enter') submit(); },
                        placeholder: "SEARCH BLACKHOPE.COM"
                    }),
                    _jsx("button", { className: "search-overlay__close", onClick: closeSearch, children: "CLOSE" })
                ]
            }),
            !query.trim() && _jsx("div", {
                className: "search-overlay__discover",
                children: quickLinks.map((group) => _jsxs("section", {
                    children: [
                        _jsx("h3", { children: group.title }),
                        _jsx("div", {
                            children: group.items.map(([label, href]) => _jsx(Link, { to: href, onClick: closeSearch, children: label }, `${group.title}-${label}`))
                        })
                    ]
                }, group.title))
            }),
            query.trim() && _jsxs("div", {
                className: "search-overlay__body",
                children: [
                    _jsxs("div", {
                        className: "search-overlay__summary",
                        children: [
                            _jsx("span", { children: results.length ? `${results.length} SUGGESTED` : 'NO RESULTS' }),
                            _jsx("button", { className: "text-link", onClick: submit, children: "VIEW ALL RESULTS" })
                        ]
                    }),
                    results.length > 0 && _jsx("div", { className: "search-overlay__grid", children: results.map((p) => _jsx(ProductCard, { product: p }, p.id)) }),
                    !results.length && _jsx("p", { className: "search-overlay__empty", children: "Try a product name, SKU, category or collection." })
                ]
            })
        ]
    });
}
