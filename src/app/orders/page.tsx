"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Package, Clock, CheckCircle, Truck, XCircle, ShoppingBag, ArrowRight } from "lucide-react";

const MY_ORDERS = `query {
  myOrders { id totalAmount status createdAt items { id book { title } quantity price } payment { status } }
}`;

type Order = { id: string; totalAmount: number; status: string; createdAt: string; items: { id: string; book: { title: string }; quantity: number; price: number }[]; payment: { status: string } | null };

const STATUS_CONFIG: Record<string, { color: string; icon: React.ReactNode }> = {
  PENDING:   { color: "bg-amber-950/50 text-amber-400 border-amber-800/40",    icon: <Clock size={12} /> },
  CONFIRMED: { color: "bg-blue-950/50 text-blue-400 border-blue-800/40",      icon: <CheckCircle size={12} /> },
  SHIPPED:   { color: "bg-violet-950/50 text-violet-400 border-violet-800/40", icon: <Truck size={12} /> },
  DELIVERED: { color: "bg-emerald-950/50 text-emerald-400 border-emerald-800/40", icon: <CheckCircle size={12} /> },
  CANCELLED: { color: "bg-red-950/50 text-red-400 border-red-800/40",         icon: <XCircle size={12} /> },
};

export default function OrdersPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { router.push("/login"); return; }
    gqlRequest<{ myOrders: Order[] }>(MY_ORDERS, {}, token).then((d) => { setOrders(d.myOrders); setLoading(false); });
  }, [token]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Package size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">My Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-16 text-center">
          <ShoppingBag size={48} className="text-[#3a3a4a] mx-auto mb-4" />
          <p className="text-[#6b6b80] mb-6">No orders yet</p>
          <Link href="/books" className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:from-violet-500 hover:to-purple-500 transition-all">
            Start Shopping <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        orders.map((order) => {
          const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.PENDING;
          return (
            <div key={order.id} className="bg-[#16161d] border border-[#2a2a3a] hover:border-[#3a3a4a] rounded-2xl p-5 space-y-4 transition-colors">
              <div className="flex justify-between items-start flex-wrap gap-3">
                <div>
                  <p className="font-mono text-xs text-[#6b6b80]">#{order.id.slice(-10).toUpperCase()}</p>
                  <p className="text-xs text-[#3a3a4a] mt-0.5">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <div className="flex items-center gap-2">
                  {order.payment && (
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${order.payment.status === "SUCCESS" ? "bg-emerald-950/50 text-emerald-400 border-emerald-800/40" : "bg-red-950/50 text-red-400 border-red-800/40"}`}>
                      {order.payment.status}
                    </span>
                  )}
                  <span className={`flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${cfg.color}`}>
                    {cfg.icon} {order.status}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-[#a0a0b8] truncate pr-4">{item.book.title} <span className="text-[#3a3a4a]">×{item.quantity}</span></span>
                    <span className="text-[#6b6b80] whitespace-nowrap">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#2a2a3a] pt-3 flex justify-between items-center">
                <span className="text-[#6b6b80] text-sm">Total</span>
                <span className="font-bold text-violet-300 text-lg">₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
