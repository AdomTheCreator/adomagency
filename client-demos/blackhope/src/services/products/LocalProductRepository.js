import { products } from '../../data/products.js';
import { productMatchesQuery } from '../../utils/search.js';
export class LocalProductRepository {
    async getAll() { return products; }
    async getBySlug(slug) { return products.find((p) => p.slug === slug); }
    async getById(id) { return products.find((p) => p.id === id); }
    async search(query) { return products.filter((product) => productMatchesQuery(product, query)); }
}
export const productRepository = new LocalProductRepository();
