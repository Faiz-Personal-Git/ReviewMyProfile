import { useCallback, useEffect, useMemo, useState } from "react";
import { CartContext } from "./cartContext.js";

const STORAGE_KEY = "blinq.cart.v1";
function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);
  const addItem = useCallback((item) => setItems((current) => {
    const key = `${item.slug}:${item.variant || ""}`;
    const existing = current.find((line) => `${line.slug}:${line.variant || ""}` === key);
    if (existing) return current.map((line) => `${line.slug}:${line.variant || ""}` === key ? { ...line, quantity: Math.min(99, line.quantity + item.quantity) } : line);
    return [...current, { ...item, key, quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)) }];
  }), []);
  const updateQuantity = useCallback((key, quantity) => setItems((current) => current.map((item) => item.key === key ? { ...item, quantity: Math.max(1, Math.min(99, Number(quantity) || 1)) } : item)), []);
  const removeItem = useCallback((key) => setItems((current) => current.filter((item) => item.key !== key)), []);
  const clearCart = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({ items, addItem, updateQuantity, removeItem, clearCart, count: items.reduce((sum, item) => sum + item.quantity, 0) }), [items, addItem, updateQuantity, removeItem, clearCart]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
