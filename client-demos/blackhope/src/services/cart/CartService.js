const KEY = 'blackhope:cart:v1';
export const cartService = {
    load() {
        try {
            return JSON.parse(localStorage.getItem(KEY) || '[]');
        }
        catch {
            return [];
        }
    },
    save(items) { localStorage.setItem(KEY, JSON.stringify(items)); }
};
