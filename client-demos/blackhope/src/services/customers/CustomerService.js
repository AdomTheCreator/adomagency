const CUSTOMER_KEY = 'blackhope:customers:v1';

const safeParse = (value, fallback) => {
    try { return JSON.parse(value || '') ?? fallback; }
    catch { return fallback; }
};

export class LocalCustomerService {
    getStore() {
        return safeParse(localStorage.getItem(CUSTOMER_KEY), {});
    }

    persist(store) {
        localStorage.setItem(CUSTOMER_KEY, JSON.stringify(store));
    }

    async getProfile(customerId) {
        return this.getStore()[customerId] || { defaultAddress: null };
    }

    async getDefaultAddress(customerId) {
        return this.getStore()[customerId]?.defaultAddress || null;
    }

    async saveDefaultAddress(customerId, address) {
        const store = this.getStore();
        const normalized = {
            id: address.id || `address-${Date.now()}`,
            firstName: String(address.firstName || '').trim(),
            lastName: String(address.lastName || '').trim(),
            address1: String(address.address1 || '').trim(),
            address2: String(address.address2 || '').trim(),
            city: String(address.city || '').trim(),
            postalCode: String(address.postalCode || '').trim(),
            country: String(address.country || 'Italy').trim() || 'Italy',
            phone: String(address.phone || '').trim()
        };
        store[customerId] = {
            ...(store[customerId] || {}),
            defaultAddress: normalized
        };
        this.persist(store);
        return normalized;
    }

    async removeDefaultAddress(customerId) {
        const store = this.getStore();
        store[customerId] = {
            ...(store[customerId] || {}),
            defaultAddress: null
        };
        this.persist(store);
        return true;
    }
}

export const customerService = new LocalCustomerService();
