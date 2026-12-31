import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products.js';
import { cartService } from '../services/cart/CartService.js';
const CartContext = createContext(null);
export function CartProvider({ children }) {
    const [items, setItems] = useState(() => cartService.load());
    useEffect(() => { cartService.save(items); }, [items]);
    const resolvedItems = useMemo(() => items.flatMap((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? [{ ...item, product, displayColor: item.color || product.color, displayImage: item.image || product.images[0] }] : [];
    }), [items]);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = resolvedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const add = (productId, size, quantity = 1, color, image) => setItems((current) => {
        const key = [productId, size, color || ''].join(':');
        const existing = current.find((item) => item.key === key);
        if (existing)
            return current.map((item) => item.key === key ? { ...item, quantity: item.quantity + quantity } : item);
        return [...current, { key, productId, size, quantity, color, image }];
    });
    const remove = (key) => setItems((current) => current.filter((item) => item.key !== key));
    const setQuantity = (key, quantity) => setItems((current) => quantity <= 0 ? current.filter((i) => i.key !== key) : current.map((i) => i.key === key ? { ...i, quantity } : i));
    const clear = () => setItems([]);
    return _jsx(CartContext.Provider, { value: { items, resolvedItems, count, subtotal, add, remove, setQuantity, clear }, children: children });
}
export function useCart() {
    const value = useContext(CartContext);
    if (!value)
        throw new Error('useCart must be used within CartProvider');
    return value;
}
