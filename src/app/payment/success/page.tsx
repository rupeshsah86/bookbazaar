"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Suspense } from "react";

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  return (
    <div className="min-h-[75vh] flex items-center justify-center">
      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-12 text-center max-w-md w-full shadow-2xl">
        <div className="w-20 h-20 rounded-full bg-emerald-950/50 border border-emerald-800/40 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Payment Successful!</h1>
        <p className="text-[#6b6b80] text-sm mb-2">Your order has been confirmed.</p>
        <p className="font-mono text-xs text-violet-400 bg-violet-950/40 border border-violet-800/30 px-3 py-1.5 rounded-lg inline-block mb-8">
          #{orderId?.slice(-12).toUpperCase()}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/orders" className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all">
            View Orders <ArrowRight size={15} />
          </Link>
          <Link href="/books" className="flex items-center gap-2 bg-[#1e1e28] hover:bg-[#252530] border border-[#2a2a3a] text-[#a0a0b8] hover:text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense><SuccessContent /></Suspense>;
}
