"use client";
import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot } from "lucide-react";

const FAQ: Record<string, string> = {
  "how to order": "Browse books → Add to cart → Checkout → Pay via Razorpay. That's it! 🛒",
  "payment": "We support Razorpay — Cards, UPI, Net Banking, and Wallets are all accepted.",
  "return": "Returns accepted within 7 days of delivery for damaged or defective items.",
  "track order": "Go to the Orders page in your account to track real-time order status.",
  "cancel": "Orders can be cancelled before they are shipped from your Orders page.",
  "recommend": "Filter by category, sort by Top Rated, or browse our homepage for featured books!",
  "account": "Register with your email on the Sign Up page — it's completely free.",
  "delivery": "Physical books are delivered in 3-7 business days across India.",
  "discount": "Watch out for seasonal sales and offers on our homepage!",
  "contact": "Email us at support@bookbazaar.com — we reply within 24 hours.",
};

function getResponse(msg: string): string {
  const lower = msg.toLowerCase();
  for (const key of Object.keys(FAQ)) {
    if (lower.includes(key)) return FAQ[key];
  }
  return "I'm not sure about that 🤔 Try asking about orders, payments, returns, delivery, or book recommendations. Or email support@bookbazaar.com!";
}

type Message = { from: "user" | "bot"; text: string };

export default function FAQChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Message[]>([
    { from: "bot", text: "Hi! I'm BookBot 🤖 Ask me about orders, payments, delivery, or book recommendations!" }
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const send = () => {
    if (!input.trim()) return;
    const userMsg: Message = { from: "user", text: input };
    const botMsg: Message = { from: "bot", text: getResponse(input) };
    setMsgs((m) => [...m, userMsg, botMsg]);
    setInput("");
  };

  const suggestions = ["How to order?", "Track my order", "Return policy", "Payment methods"];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open ? (
        <div className="w-80 bg-[#16161d] border border-[#2a2a3a] rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ height: "26rem" }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-violet-700 to-purple-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
                <Bot size={14} className="text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-none">BookBot</p>
                <p className="text-violet-200 text-[10px] mt-0.5">Always here to help</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/70 hover:text-white">
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <span className={`text-xs px-3.5 py-2.5 rounded-2xl max-w-[85%] leading-relaxed ${
                  m.from === "user"
                    ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-br-sm"
                    : "bg-[#1e1e28] border border-[#2a2a3a] text-[#e8e8f0] rounded-bl-sm"
                }`}>
                  {m.text}
                </span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick suggestions */}
          {msgs.length === 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5 flex-shrink-0">
              {suggestions.map((s) => (
                <button key={s} onClick={() => { setMsgs((m) => [...m, { from: "user", text: s }, { from: "bot", text: getResponse(s) }]); }}
                  className="text-[10px] bg-[#1e1e28] border border-[#2a2a3a] hover:border-violet-600/60 text-[#a0a0b8] hover:text-violet-300 px-2.5 py-1 rounded-full transition-colors">
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-[#2a2a3a] p-3 flex gap-2 flex-shrink-0">
            <input
              className="flex-1 text-xs bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] rounded-xl px-3 py-2 outline-none transition-colors"
              placeholder="Ask something..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button onClick={send}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl p-2 transition-all">
              <Send size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => setOpen(true)}
          className="relative bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-2xl p-3.5 shadow-2xl shadow-violet-900/50 hover:shadow-violet-900/70 transition-all hover:scale-105 group">
          <MessageCircle size={22} />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0f0f13]" />
        </button>
      )}
    </div>
  );
}
