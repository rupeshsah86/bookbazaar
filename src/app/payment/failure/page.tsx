"use client";
import Link from "next/link";
import { XCircle, RotateCcw, ShoppingCart } from "lucide-react";

export default function PaymentFailurePage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center">
      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-12 text-center max-w-md w-full shadow-2xl">
        <div className="w-20 h-20 rounded-full bg-red-950/50 border border-red-800/40 flex items-center justify-center mx-auto mb-6">
          <XCircle size={40} className="text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Payment Failed</h1>
        <p className="text-[#6b6b80] text-sm mb-8">Something went wrong. Your cart is still saved.</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/checkout" className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all">
            <RotateCcw size={15} /> Try Again
          </Link>
          <Link href="/cart" className="flex items-center gap-2 bg-[#1e1e28] hover:bg-[#252530] border border-[#2a2a3a] text-[#a0a0b8] hover:text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all">
            <ShoppingCart size={15} /> Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
