import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { products } from '../data/products.js';
const KEY = 'blackhope:recent:v1';
const RecentContext = createContext(null);
export function RecentProvider({ children }) {
    const [ids, setIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(KEY) || '[]');
        }
        catch {
            return [];
        }
    });
    const push = useCallback((id) => setIds((current) => {
        const next = [id, ...current.filter((item) => item !== id)].slice(0, 8);
        if (next.length === current.length && next.every((value, index) => value === current[index]))
            return current;
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
    }), []);
    const items = useMemo(() => ids.flatMap((id) => products.find((p) => p.id === id) ?? []), [ids]);
    return _jsx(RecentContext.Provider, { value: { items, push }, children: children });
}
export function useRecent() {
    const value = useContext(RecentContext);
    if (!value)
        throw new Error('useRecent must be used within RecentProvider');
    return value;
}
