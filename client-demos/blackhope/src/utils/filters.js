export const defaultFilters = {
    genders: [], categories: [], subcategories: [], availability: [], sizes: [], minPrice: 0, maxPrice: 1000
};
export function applyFilters(products, filters) {
    return products.filter((p) => {
        if (filters.genders.length && !filters.genders.includes(p.gender))
            return false;
        if (filters.categories.length && !filters.categories.includes(p.category))
            return false;
        if (filters.subcategories.length && !filters.subcategories.includes(p.subcategory))
            return false;
        if (filters.availability.length && !filters.availability.includes(p.availability))
            return false;
        if (filters.sizes.length && !filters.sizes.some((size) => p.availableSizes.includes(size)))
            return false;
        if (p.price < filters.minPrice || p.price > filters.maxPrice)
            return false;
        return true;
    });
}
export function sortProducts(products, sort) {
    const copy = [...products];
    if (sort === 'NEWEST')
        return copy.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    if (sort === 'PRICE_ASC')
        return copy.sort((a, b) => a.price - b.price);
    if (sort === 'PRICE_DESC')
        return copy.sort((a, b) => b.price - a.price);
    return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || b.releasedAt.localeCompare(a.releasedAt));
}
