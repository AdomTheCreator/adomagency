import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products.js';
import { DEMO_ACCOUNT } from '../services/auth/AuthService.js';
import { useAuth } from './AuthContext.js';

const WishlistContext = createContext(null);
const GUEST_KEY = 'blackhope:wishlist:guest:v1';
const DEMO_PRESET = ['bh001', 'bh005', 'bh019'];

const readIds = (key, fallback = []) => {
    try {
        const value = JSON.parse(localStorage.getItem(key) || 'null');
        return Array.isArray(value) ? value : fallback;
    } catch { return fallback; }
};
const keyFor = (user) => user ? `blackhope:wishlist:user:${user.email.toLowerCase()}:v1` : GUEST_KEY;

export function WishlistProvider({ children }) {
    const { user } = useAuth();
    const storageKey = keyFor(user);
    const [ids, setIds] = useState(() => readIds(storageKey));

    useEffect(() => {
        if (user) {
            const stored = readIds(storageKey, []);
            const guest = readIds(GUEST_KEY, []);
            const preset = user.email.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase() && localStorage.getItem(storageKey) === null ? DEMO_PRESET : [];
            const merged = [...new Set([...stored, ...guest, ...preset])];
            setIds(merged);
            localStorage.setItem(storageKey, JSON.stringify(merged));
            if (guest.length) localStorage.removeItem(GUEST_KEY);
        } else {
            setIds(readIds(GUEST_KEY, []));
        }
    }, [storageKey, user]);

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify(ids));
    }, [ids, storageKey]);

    const has = useCallback((productId) => ids.includes(productId), [ids]);
    const toggle = useCallback((productId) => setIds((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [productId, ...current]), []);
    const remove = useCallback((productId) => setIds((current) => current.filter((id) => id !== productId)), []);
    const clear = useCallback(() => setIds([]), []);
    const items = useMemo(() => ids.flatMap((id) => products.find((product) => product.id === id) ?? []), [ids]);
    const value = useMemo(() => ({ ids, items, count: ids.length, has, toggle, remove, clear }), [ids, items, has, toggle, remove, clear]);
    return _jsx(WishlistContext.Provider, { value, children });
}

export function useWishlist() {
    const value = useContext(WishlistContext);
    if (!value) throw new Error('useWishlist must be used within WishlistProvider');
    return value;
}
