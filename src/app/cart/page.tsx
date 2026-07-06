"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

const MY_CART = `query { myCart { id items { id book { id title price imageUrl } quantity } total } }`;
const UPDATE = `mutation Update($cartItemId: ID!, $quantity: Int!) {
  updateCartItem(cartItemId: $cartItemId, quantity: $quantity) { id items { id book { id title price imageUrl } quantity } total }
}`;
const REMOVE = `mutation Remove($cartItemId: ID!) {
  removeFromCart(cartItemId: $cartItemId) { id items { id book { id title price imageUrl } quantity } total }
}`;

type CartItem = { id: string; book: { id: string; title: string; price: number; imageUrl: string }; quantity: number };

export default function CartPage() {
  const { token } = useAuth();
  const { setCart } = useCart();
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = (data: { id: string; items: CartItem[]; total: number }) => {
    setItems(data.items); setTotal(data.total); setCart(data.items, data.total);
  };

  useEffect(() => {
    if (!token) { router.push("/login"); return; }
    gqlRequest<{ myCart: { id: string; items: CartItem[]; total: number } }>(MY_CART, {}, token)
      .then((d) => { refresh(d.myCart); setLoading(false); });
  }, [token]);

  const update = async (id: string, quantity: number) => {
    const data = await gqlRequest<{ updateCartItem: { id: string; items: CartItem[]; total: number } }>(UPDATE, { cartItemId: id, quantity }, token!);
    refresh(data.updateCartItem);
  };
  const remove = async (id: string) => {
    const data = await gqlRequest<{ removeFromCart: { id: string; items: CartItem[]; total: number } }>(REMOVE, { cartItemId: id }, token!);
    refresh(data.removeFromCart);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <ShoppingCart size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">Your Cart</h1>
        {items.length > 0 && <span className="bg-violet-950/60 text-violet-300 text-xs font-semibold px-2.5 py-1 rounded-full border border-violet-800/40">{items.length} items</span>}
      </div>

      {items.length === 0 ? (
        <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-16 text-center">
          <ShoppingCart size={48} className="text-[#3a3a4a] mx-auto mb-4" />
          <p className="text-[#6b6b80] mb-6">Your cart is empty</p>
          <Link href="/books" className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:from-violet-500 hover:to-purple-500 transition-all">
            Browse Books <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="bg-[#16161d] border border-[#2a2a3a] hover:border-[#3a3a4a] rounded-2xl p-4 flex gap-4 items-center transition-colors">
                <div className="relative w-14 h-18 rounded-lg overflow-hidden flex-shrink-0 bg-[#1e1e28]" style={{height: "4.5rem"}}>
                  <Image src={item.book.imageUrl} alt={item.book.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#e8e8f0] text-sm truncate">{item.book.title}</p>
                  <p className="text-violet-400 font-bold text-sm mt-0.5">₹{item.book.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-1 bg-[#1e1e28] border border-[#2a2a3a] rounded-xl overflow-hidden">
                  <button onClick={() => item.quantity > 1 ? update(item.id, item.quantity - 1) : remove(item.id)}
                    className="px-3 py-2 hover:bg-[#252530] text-[#6b6b80] hover:text-white transition-colors">
                    <Minus size={13} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-white">{item.quantity}</span>
                  <button onClick={() => update(item.id, item.quantity + 1)}
                    className="px-3 py-2 hover:bg-[#252530] text-[#6b6b80] hover:text-white transition-colors">
                    <Plus size={13} />
                  </button>
                </div>
                <p className="font-bold text-white w-20 text-right text-sm">₹{(item.book.price * item.quantity).toFixed(2)}</p>
                <button onClick={() => remove(item.id)} className="p-2 text-[#3a3a4a] hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors ml-1">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[#6b6b80]">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="text-white font-bold">₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-5 pb-5 border-b border-[#2a2a3a]">
              <span className="text-[#6b6b80]">Shipping</span>
              <span className="text-emerald-400 text-sm font-semibold">Free</span>
            </div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-white font-bold text-lg">Total</span>
              <span className="text-2xl font-extrabold text-violet-300">₹{total.toFixed(2)}</span>
            </div>
            <Link href="/checkout"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-900/30">
              Proceed to Checkout <ArrowRight size={17} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
