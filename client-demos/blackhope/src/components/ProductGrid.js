import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ProductCard } from './ProductCard.js';
export function ProductGrid({ products, empty = 'NO PRODUCTS FOUND', priorityCount = 0 }) {
    if (!products.length)
        return _jsxs("div", { className: "empty-state", children: [_jsx("p", { children: empty }), _jsx("p", { children: "Adjust the current selection or clear the active filters." })] });
    return _jsx("div", { className: "product-grid", children: products.map((product, index) => _jsx(ProductCard, { product: product, priority: index < priorityCount }, product.id)) });
}
