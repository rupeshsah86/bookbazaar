"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { ShoppingCart, BookOpen, User, LogOut, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();

  return (
    <nav className="sticky top-0 z-50 bg-[#0f0f13]/80 backdrop-blur-xl border-b border-[#2a2a3a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-900/40">
            <BookOpen size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
            BookBazaar
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/books" className="px-4 py-2 text-sm text-[#a0a0b8] hover:text-white hover:bg-[#1e1e28] rounded-lg transition-all">
            Browse Books
          </Link>
          {user && (
            <Link href="/orders" className="px-4 py-2 text-sm text-[#a0a0b8] hover:text-white hover:bg-[#1e1e28] rounded-lg transition-all">
              My Orders
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="px-4 py-2 text-sm text-violet-400 hover:text-violet-300 hover:bg-violet-950/40 rounded-lg transition-all flex items-center gap-1.5">
              <LayoutDashboard size={14} /> Admin
            </Link>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/cart" className="relative p-2 rounded-lg hover:bg-[#1e1e28] transition text-[#a0a0b8] hover:text-white">
                <ShoppingCart size={20} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-violet-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                )}
              </Link>
              <Link href="/profile" className="p-2 rounded-lg hover:bg-[#1e1e28] transition text-[#a0a0b8] hover:text-white">
                <User size={20} />
              </Link>
              <button onClick={() => { logout(); router.push("/"); }}
                className="p-2 rounded-lg hover:bg-red-950/40 transition text-[#a0a0b8] hover:text-red-400">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 text-sm text-[#a0a0b8] hover:text-white transition rounded-lg hover:bg-[#1e1e28]">
                Login
              </Link>
              <Link href="/signup" className="px-4 py-2 text-sm font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-lg transition-all shadow-lg shadow-violet-900/30">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
