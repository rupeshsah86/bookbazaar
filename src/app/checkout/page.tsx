"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { CreditCard, Lock, ShoppingBag, CheckCircle, Smartphone, Building2 } from "lucide-react";

const MY_CART = `query { myCart { id items { id book { id title price imageUrl } quantity } total } }`;
const PLACE_ORDER = `mutation { placeOrder { razorpayOrderId amount currency orderId } }`;
const VERIFY = `mutation Verify($orderId: String!, $razorpayOrderId: String!, $razorpayPaymentId: String!, $razorpaySignature: String!) {
  verifyPayment(orderId: $orderId, razorpayOrderId: $razorpayOrderId, razorpayPaymentId: $razorpayPaymentId, razorpaySignature: $razorpaySignature) { id status }
}`;

type CartItem = { id: string; book: { id: string; title: string; price: number; imageUrl: string }; quantity: number };

declare global {
  interface Window { Razorpay: new (options: Record<string, unknown>) => { open: () => void }; }
}

const IS_MOCK = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID === "MOCK" || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

type PayMethod = "card" | "upi" | "netbanking";

export default function CheckoutPage() {
  const { token, user } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [step, setStep] = useState<"summary" | "mock-pay" | "processing">("summary");
  const [payMethod, setPayMethod] = useState<PayMethod>("card");
  const [cardNum, setCardNum] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upi, setUpi] = useState("");

  useEffect(() => {
    if (!token) { router.push("/login"); return; }
    gqlRequest<{ myCart: { items: CartItem[]; total: number } }>(MY_CART, {}, token).then((d) => {
      setItems(d.myCart.items); setTotal(d.myCart.total); setLoading(false);
    });
    if (!IS_MOCK) {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.head.appendChild(s);
    }
  }, [token]);

  // Real Razorpay flow
  const handleRealPayment = async () => {
    setPaying(true);
    try {
      const data = await gqlRequest<{ placeOrder: { razorpayOrderId: string; amount: number; currency: string; orderId: string } }>(PLACE_ORDER, {}, token!);
      const { razorpayOrderId, amount, currency, orderId } = data.placeOrder;
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount, currency,
        name: "BookBazaar",
        description: "Book Purchase",
        order_id: razorpayOrderId,
        handler: async (res: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          await gqlRequest(VERIFY, { orderId, razorpayOrderId: res.razorpay_order_id, razorpayPaymentId: res.razorpay_payment_id, razorpaySignature: res.razorpay_signature }, token!);
          router.push(`/payment/success?orderId=${orderId}`);
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: "#7c3aed" },
        modal: { ondismiss: () => { setPaying(false); } },
      };
      new window.Razorpay(options).open();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Checkout failed");
      setPaying(false);
    }
  };

  // Mock payment flow
  const handleMockPay = async () => {
    setStep("processing");
    try {
      const data = await gqlRequest<{ placeOrder: { razorpayOrderId: string; orderId: string } }>(PLACE_ORDER, {}, token!);
      const { razorpayOrderId, orderId } = data.placeOrder;
      // Simulate processing delay
      await new Promise((r) => setTimeout(r, 1800));
      await gqlRequest(VERIFY, { orderId, razorpayOrderId, razorpayPaymentId: `mock_pay_${Date.now()}`, razorpaySignature: "mock" }, token!);
      router.push(`/payment/success?orderId=${orderId}`);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Payment failed");
      setStep("mock-pay");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // Processing screen
  if (step === "processing") return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-12 text-center max-w-sm w-full">
        <div className="w-16 h-16 rounded-full bg-violet-950/50 border border-violet-700/40 flex items-center justify-center mx-auto mb-5">
          <div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
        </div>
        <h2 className="text-lg font-bold text-white mb-2">Processing Payment</h2>
        <p className="text-[#6b6b80] text-sm">Please wait while we confirm your payment…</p>
      </div>
    </div>
  );

  // Mock payment form
  if (step === "mock-pay") return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <CreditCard size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">Secure Payment</h1>
      </div>

      {/* Amount badge */}
      <div className="bg-[#16161d] border border-violet-700/40 rounded-2xl p-4 flex justify-between items-center">
        <span className="text-[#6b6b80] text-sm">Amount to pay</span>
        <span className="text-2xl font-extrabold text-violet-300">₹{total.toFixed(2)}</span>
      </div>

      {/* Payment method tabs */}
      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-5 space-y-5">
        <div className="flex gap-2">
          {([
            { id: "card", label: "Card", icon: <CreditCard size={15} /> },
            { id: "upi",  label: "UPI",  icon: <Smartphone size={15} /> },
            { id: "netbanking", label: "Net Banking", icon: <Building2 size={15} /> },
          ] as { id: PayMethod; label: string; icon: React.ReactNode }[]).map((m) => (
            <button key={m.id} onClick={() => setPayMethod(m.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${payMethod === m.id ? "bg-violet-700 text-white" : "bg-[#1e1e28] text-[#6b6b80] hover:text-white border border-[#2a2a3a]"}`}>
              {m.icon} {m.label}
            </button>
          ))}
        </div>

        {payMethod === "card" && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">Card Number</label>
              <input value={cardNum} onChange={(e) => setCardNum(e.target.value.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim())}
                placeholder="4111 1111 1111 1111" maxLength={19}
                className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-4 py-3 rounded-xl outline-none transition-colors text-sm font-mono tracking-widest" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">Expiry</label>
                <input value={expiry} onChange={(e) => { let v = e.target.value.replace(/\D/g,"").slice(0,4); if(v.length>2) v=v.slice(0,2)+"/"+v.slice(2); setExpiry(v); }}
                  placeholder="MM/YY" maxLength={5}
                  className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-4 py-3 rounded-xl outline-none transition-colors text-sm font-mono" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">CVV</label>
                <input value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g,"").slice(0,3))} type="password"
                  placeholder="•••" maxLength={3}
                  className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-4 py-3 rounded-xl outline-none transition-colors text-sm font-mono" />
              </div>
            </div>
            <p className="text-[10px] text-[#3a3a4a]">Test: use 4111 1111 1111 1111 · Any expiry · Any CVV</p>
          </div>
        )}

        {payMethod === "upi" && (
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">UPI ID</label>
            <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="yourname@upi"
              className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-4 py-3 rounded-xl outline-none transition-colors text-sm" />
            <p className="text-[10px] text-[#3a3a4a]">Test: use success@razorpay</p>
          </div>
        )}

        {payMethod === "netbanking" && (
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">Select Bank</label>
            <select className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] px-4 py-3 rounded-xl outline-none transition-colors text-sm">
              {["State Bank of India","HDFC Bank","ICICI Bank","Axis Bank","Kotak Mahindra Bank"].map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        )}

        <button onClick={handleMockPay}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white py-3.5 rounded-xl font-bold transition-all shadow-xl shadow-violet-900/40">
          <CheckCircle size={18} /> Pay ₹{total.toFixed(2)} Securely
        </button>

        <div className="flex items-center justify-center gap-2 text-[10px] text-[#3a3a4a]">
          <Lock size={11} /> 256-bit SSL encrypted · Powered by Razorpay
        </div>
      </div>

      <button onClick={() => setStep("summary")} className="text-sm text-[#6b6b80] hover:text-white transition-colors">
        ← Back to summary
      </button>
    </div>
  );

  // Order Summary
  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <ShoppingBag size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">Order Summary</h1>
      </div>

      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-6 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between items-center text-sm">
            <span className="text-[#a0a0b8] flex-1 truncate pr-4">{item.book.title} <span className="text-[#6b6b80]">×{item.quantity}</span></span>
            <span className="font-semibold text-white whitespace-nowrap">₹{(item.book.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div className="border-t border-[#2a2a3a] pt-4 flex justify-between">
          <span className="text-[#6b6b80]">Shipping</span>
          <span className="text-emerald-400 font-semibold text-sm">Free</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-bold text-white text-lg">Total</span>
          <span className="text-2xl font-extrabold text-violet-300">₹{total.toFixed(2)}</span>
        </div>
      </div>

      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-4 flex items-center gap-3 text-sm text-[#6b6b80]">
        <Lock size={16} className="text-emerald-400 flex-shrink-0" />
        <span>Your payment is secured with 256-bit SSL encryption</span>
      </div>

      <button onClick={IS_MOCK ? () => setStep("mock-pay") : handleRealPayment}
        disabled={paying || items.length === 0}
        className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white py-4 rounded-xl font-bold text-base transition-all shadow-xl shadow-violet-900/40 disabled:opacity-50">
        {paying
          ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          : <><CreditCard size={20} /> Proceed to Payment · ₹{total.toFixed(2)}</>}
      </button>
    </div>
  );
}
