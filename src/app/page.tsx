import Link from "next/link";
import { BookOpen, Zap, Shield, Truck, ArrowRight, Star } from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-24">
      {/* Hero */}
      <section className="relative pt-16 pb-20 text-center overflow-hidden">
        {/* Glow bg */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-violet-700/20 rounded-full blur-[120px]" />
        </div>
        <div className="inline-flex items-center gap-2 bg-violet-950/60 border border-violet-800/50 text-violet-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          <Star size={12} className="fill-violet-400 text-violet-400" /> 10,000+ Books Available
        </div>
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
          Your Next Great
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
            Read Awaits
          </span>
        </h1>
        <p className="text-[#6b6b80] text-lg sm:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
          Discover thousands of books across every genre. Delivered fast, priced fairly, loved by readers.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link href="/books"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all shadow-xl shadow-violet-900/40 text-sm">
            Browse Books <ArrowRight size={16} />
          </Link>
          <Link href="/signup"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#1e1e28] hover:bg-[#252530] border border-[#2a2a3a] text-white font-semibold rounded-xl transition-all text-sm">
            Create Free Account
          </Link>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-12 mt-16 flex-wrap">
          {[["10K+", "Books"], ["50K+", "Readers"], ["4.9★", "Rating"], ["3-7", "Day Delivery"]].map(([val, label]) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold text-white">{val}</p>
              <p className="text-xs text-[#6b6b80] mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">Why Choose BookBazaar?</h2>
          <p className="text-[#6b6b80]">Everything you need for your reading journey</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { icon: <Zap size={24} className="text-amber-400" />, title: "Instant Access", desc: "Digital books delivered to your library instantly after purchase.", glow: "from-amber-900/20" },
            { icon: <Shield size={24} className="text-emerald-400" />, title: "Secure Checkout", desc: "Bank-grade security powered by Razorpay. Your data is safe.", glow: "from-emerald-900/20" },
            { icon: <Truck size={24} className="text-violet-400" />, title: "Fast Shipping", desc: "Physical books shipped within 3-7 business days pan India.", glow: "from-violet-900/20" },
          ].map((f) => (
            <div key={f.title} className={`bg-gradient-to-b ${f.glow} to-transparent bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-6 hover:border-[#3a3a4a] transition-all`}>
              <div className="w-10 h-10 rounded-xl bg-[#1e1e28] flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-bold text-white mb-2">{f.title}</h3>
              <p className="text-[#6b6b80] text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-[#16161d] border border-[#2a2a3a] rounded-3xl p-12 text-center">
        <div className="absolute inset-0 -z-10">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-violet-800/15 rounded-full blur-[80px]" />
        </div>
        <BookOpen size={40} className="text-violet-400 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-white mb-3">Start Reading Today</h2>
        <p className="text-[#6b6b80] mb-8 max-w-md mx-auto">Join thousands of readers who trust BookBazaar for their next great read.</p>
        <Link href="/books"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all shadow-xl shadow-violet-900/40">
          Explore All Books <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
