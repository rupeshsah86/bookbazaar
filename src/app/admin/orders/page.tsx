"use client";
import { useEffect, useState } from "react";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { ShoppingBag, ChevronDown } from "lucide-react";

const ALL_ORDERS = `query {
  allOrders { id totalAmount status createdAt user { name email } items { id book { title } quantity price } }
}`;
const UPDATE_STATUS = `mutation UpdateStatus($orderId: ID!, $status: OrderStatus!) {
  updateOrderStatus(orderId: $orderId, status: $status) { id status }
}`;

type Order = { id: string; totalAmount: number; status: string; createdAt: string; user: { name: string; email: string }; items: { id: string; book: { title: string }; quantity: number; price: number }[] };
const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-950/50 text-amber-400 border-amber-800/40",
  CONFIRMED: "bg-blue-950/50 text-blue-400 border-blue-800/40",
  SHIPPED: "bg-violet-950/50 text-violet-400 border-violet-800/40",
  DELIVERED: "bg-emerald-950/50 text-emerald-400 border-emerald-800/40",
  CANCELLED: "bg-red-950/50 text-red-400 border-red-800/40",
};

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  const fetch = () => gqlRequest<{ allOrders: Order[] }>(ALL_ORDERS, {}, token!).then((d) => setOrders(d.allOrders));
  useEffect(() => { fetch(); }, []);

  const updateStatus = async (orderId: string, status: string) => {
    await gqlRequest(UPDATE_STATUS, { orderId, status }, token!); fetch();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <ShoppingBag size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">All Orders</h1>
        <span className="bg-[#1e1e28] border border-[#2a2a3a] text-[#6b6b80] text-xs font-semibold px-2.5 py-1 rounded-full">{orders.length} total</span>
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="bg-[#16161d] border border-[#2a2a3a] hover:border-[#3a3a4a] rounded-2xl p-5 space-y-3 transition-colors">
            <div className="flex justify-between items-start flex-wrap gap-3">
              <div>
                <p className="font-semibold text-white text-sm">{order.user.name}
                  <span className="text-[#6b6b80] font-normal"> · {order.user.email}</span>
                </p>
                <p className="font-mono text-xs text-[#3a3a4a] mt-0.5">#{order.id.slice(-10).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                <div className="relative">
                  <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="appearance-none bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] text-xs px-3 py-1.5 pr-7 rounded-lg outline-none transition-colors cursor-pointer">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6b6b80] pointer-events-none" />
                </div>
              </div>
            </div>
            <div className="space-y-0.5">
              {order.items.map((i) => (
                <p key={i.id} className="text-xs text-[#6b6b80]">{i.book.title} ×{i.quantity} — <span className="text-[#a0a0b8]">₹{(i.price * i.quantity).toFixed(2)}</span></p>
              ))}
            </div>
            <div className="border-t border-[#2a2a3a] pt-3 flex justify-between">
              <span className="text-[#6b6b80] text-sm">Total</span>
              <span className="font-bold text-violet-300">₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        ))}
        {orders.length === 0 && <p className="text-center text-[#6b6b80] py-16">No orders yet</p>}
      </div>
    </div>
  );
}
