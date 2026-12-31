import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { products } from '../data/products.js';
import { FilterDrawer } from '../components/FilterDrawer.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { Seo } from '../components/Seo.js';
import { ResponsiveImage } from '../components/ResponsiveImage.js';
import { applyFilters, defaultFilters, sortProducts } from '../utils/filters.js';
export default function Catalog({ title, gender, category, excludeCategory, mode }) {
    const [params] = useSearchParams();
    const currentLocation = useLocation();
    const [filterOpen, setFilterOpen] = useState(false);
    const [sort, setSort] = useState('FEATURED');
    const routeFilters = useMemo(() => {
        const matchValue = (value, values) => {
            if (!value)
                return null;
            return values.find((candidate) => candidate.toLowerCase() === value.toLowerCase()) || value;
        };
        const genderParam = params.get('gender');
        const categoryParam = params.get('category');
        const subcategoryParam = params.get('subcategory');
        const knownCategories = [...new Set(products.map((p) => p.category))];
        const knownSubcategories = [...new Set(products.map((p) => p.subcategory))];
        return {
            ...defaultFilters,
            genders: genderParam ? [genderParam.toUpperCase()] : [],
            categories: categoryParam ? [matchValue(categoryParam, knownCategories)] : [],
            subcategories: subcategoryParam ? [matchValue(subcategoryParam, knownSubcategories)] : []
        };
    }, [params]);
    const [filters, setFilters] = useState(routeFilters);
    const [pending, setPending] = useState(routeFilters);
    useEffect(() => { setFilters(routeFilters); setPending(routeFilters); }, [routeFilters]);
    const base = useMemo(() => products.filter((p) => (!gender || p.gender === gender) && (!category || p.category === category) && (!excludeCategory || p.category !== excludeCategory) && (mode !== 'new' || p.newArrival)), [category, excludeCategory, gender, mode]);
    const availableFilterOptions = useMemo(() => ({
        categories: [...new Set(base.map((p) => p.category))],
        subcategories: [...new Set(base.map((p) => p.subcategory))]
    }), [base]);
    const filtered = useMemo(() => sortProducts(applyFilters(base, filters), sort), [base, filters, sort]);
    const activeCount = filters.genders.length + filters.categories.length + filters.subcategories.length + filters.availability.length + filters.sizes.length + Number(filters.minPrice > 0) + Number(filters.maxPrice < 1000);
    return _jsxs(_Fragment, { children: [_jsx(Seo, { title: title, description: `Shop ${title.toLowerCase()} from BLACKHOPE. Contemporary clothing and footwear in black and white.`, path: currentLocation.pathname + currentLocation.search }), _jsxs("section", { className: "catalog-head", children: [_jsx("h1", { children: title }), _jsxs("p", { children: [filtered.length, " ITEMS"] })] }), (title === 'FOOTWEAR' || title.includes('FOOTWEAR')) && _jsx("div", { className: "catalog-editorial", children: _jsx(ResponsiveImage, { src: "./images/editorial/footwear-banner.webp", alt: "BLACKHOPE footwear", width: "1920", height: "720" }) }), _jsxs("div", { className: "catalog-toolbar", children: [_jsxs("button", { onClick: () => { setPending(filters); setFilterOpen(true); }, children: ["FILTER", activeCount ? ` (${activeCount})` : ''] }), _jsxs("label", { children: [_jsx("span", { className: "sr-only", children: "Sort products" }), _jsxs("select", { value: sort, onChange: (e) => setSort(e.target.value), children: [_jsx("option", { value: "FEATURED", children: "FEATURED" }), _jsx("option", { value: "NEWEST", children: "NEWEST" }), _jsx("option", { value: "PRICE_ASC", children: "PRICE LOW TO HIGH" }), _jsx("option", { value: "PRICE_DESC", children: "PRICE HIGH TO LOW" })] })] })] }), _jsx(ProductGrid, { products: filtered, priorityCount: 4 }), _jsx(FilterDrawer, { open: filterOpen, onClose: () => setFilterOpen(false), filters: pending, setFilters: setPending, onApply: () => setFilters(pending), categoryOptions: availableFilterOptions.categories, subcategoryOptions: availableFilterOptions.subcategories })] });
}
