"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Star, Package, ArrowLeft, CheckCircle } from "lucide-react";
import Link from "next/link";

const GET_BOOK = `query Book($id: ID!) {
  book(id: $id) { id title author description price imageUrl stock rating category { name } }
}`;
const ADD_TO_CART = `mutation AddToCart($bookId: ID!, $quantity: Int!) {
  addToCart(bookId: $bookId, quantity: $quantity) { id items { id book { id title price imageUrl } quantity } total }
}`;

type Book = { id: string; title: string; author: string; description: string; price: number; imageUrl: string; stock: number; rating: number; category: { name: string } };

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const { setCart } = useCart();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    gqlRequest<{ book: Book }>(GET_BOOK, { id }).then((d) => setBook(d.book));
  }, [id]);

  const addToCart = async () => {
    if (!token) { router.push("/login"); return; }
    setAdding(true);
    try {
      const data = await gqlRequest<{ addToCart: { id: string; items: { id: string; book: { id: string; title: string; price: number; imageUrl: string }; quantity: number }[]; total: number } }>(ADD_TO_CART, { bookId: id, quantity: qty }, token);
      setCart(data.addToCart.items, data.addToCart.total);
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } finally { setAdding(false); }
  };

  if (!book) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <Link href="/books" className="inline-flex items-center gap-2 text-[#6b6b80] hover:text-violet-400 text-sm transition-colors">
        <ArrowLeft size={16} /> Back to Books
      </Link>

      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-6 sm:p-8 flex gap-8 flex-col sm:flex-row">
        {/* Image */}
        <div className="relative w-full sm:w-64 h-80 flex-shrink-0 rounded-xl overflow-hidden bg-[#1e1e28]">
          <Image src={book.imageUrl} alt={book.title} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16161d]/40 to-transparent" />
        </div>

        {/* Details */}
        <div className="flex-1 space-y-4">
          <span className="inline-block bg-violet-950/60 text-violet-300 text-xs font-semibold px-3 py-1 rounded-full border border-violet-800/40">
            {book.category.name}
          </span>
          <h1 className="text-3xl font-extrabold text-white leading-tight">{book.title}</h1>
          <p className="text-[#6b6b80]">by <span className="text-[#a0a0b8] font-medium">{book.author}</span></p>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={16} className={s <= Math.round(book.rating) ? "text-amber-400 fill-amber-400" : "text-[#2a2a3a] fill-[#2a2a3a]"} />
              ))}
            </div>
            <span className="text-sm text-[#6b6b80] font-medium">{book.rating.toFixed(1)} rating</span>
          </div>

          <p className="text-[#a0a0b8] leading-relaxed text-sm">{book.description}</p>

          <div className="flex items-center gap-2 text-sm">
            <Package size={16} className={book.stock > 0 ? "text-emerald-400" : "text-red-400"} />
            <span className={book.stock > 0 ? "text-emerald-400" : "text-red-400"}>
              {book.stock > 0 ? `${book.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <div className="text-4xl font-extrabold text-white">₹{book.price.toFixed(2)}</div>

          <div className="flex items-center gap-3 pt-2">
            {/* Qty */}
            <div className="flex items-center bg-[#1e1e28] border border-[#2a2a3a] rounded-xl overflow-hidden">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2.5 hover:bg-[#252530] text-[#a0a0b8] hover:text-white transition-colors font-bold">−</button>
              <span className="px-4 py-2.5 font-bold text-white min-w-[3rem] text-center">{qty}</span>
              <button onClick={() => setQty(Math.min(book.stock, qty + 1))} className="px-4 py-2.5 hover:bg-[#252530] text-[#a0a0b8] hover:text-white transition-colors font-bold">+</button>
            </div>

            <button onClick={addToCart} disabled={adding || book.stock === 0}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 ${
                added
                  ? "bg-emerald-600 text-white"
                  : "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-900/40"
              }`}>
              {added ? <><CheckCircle size={16} /> Added!</> : adding ? "Adding..." : <><ShoppingCart size={16} /> Add to Cart</>}
            </button>
          </div>

          <Link href="/checkout"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1e1e28] hover:bg-[#252530] border border-[#2a2a3a] hover:border-violet-700/60 text-white rounded-xl font-semibold text-sm transition-all">
            Buy Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
