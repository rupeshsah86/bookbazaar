"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";

type Book = { id: string; title: string; price: number; imageUrl: string };
type CartItem = { id: string; book: Book; quantity: number };
type CartCtx = {
  items: CartItem[];
  total: number;
  setCart: (items: CartItem[], total: number) => void;
  itemCount: number;
};

const CartContext = createContext<CartCtx>({} as CartCtx);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const { token } = useAuth();

  const setCart = (newItems: CartItem[], newTotal: number) => {
    setItems(newItems);
    setTotal(newTotal);
  };

  useEffect(() => {
    if (!token) { setItems([]); setTotal(0); }
  }, [token]);

  return (
    <CartContext.Provider value={{ items, total, setCart, itemCount: items.reduce((s, i) => s + i.quantity, 0) }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
