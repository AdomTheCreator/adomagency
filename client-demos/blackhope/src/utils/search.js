const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function productMatchesQuery(product, query) {
    const terms = normalize(query).split(' ').filter(Boolean);
    if (!terms.length)
        return true;
    const haystack = normalize([
        product.name, product.sku, product.category, product.subcategory,
        product.gender, product.collection, product.color, ...product.keywords
    ].join(' '));
    return terms.every((term) => haystack.includes(term));
}
