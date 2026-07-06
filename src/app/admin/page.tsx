"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { BookOpen, Tag, ShoppingBag, Users, ArrowRight } from "lucide-react";

export default function AdminPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!token) { router.push("/login"); return; }
    if (user && user.role !== "ADMIN") router.push("/books");
  }, [token, user]);

  const cards = [
    { title: "Manage Books", href: "/admin/books", icon: <BookOpen size={24} className="text-violet-400" />, desc: "Add, edit, delete books", count: "CRUD", glow: "hover:border-violet-700/60" },
    { title: "Categories", href: "/admin/categories", icon: <Tag size={24} className="text-emerald-400" />, desc: "Manage book categories", count: "Taxonomy", glow: "hover:border-emerald-700/60" },
    { title: "Orders", href: "/admin/orders", icon: <ShoppingBag size={24} className="text-amber-400" />, desc: "View & update orders", count: "Fulfillment", glow: "hover:border-amber-700/60" },
    { title: "Users", href: "/admin/users", icon: <Users size={24} className="text-blue-400" />, desc: "View registered users", count: "Members", glow: "hover:border-blue-700/60" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1>
        <p className="text-[#6b6b80] mt-1 text-sm">Manage your BookBazaar store</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link key={card.href} href={card.href}
            className={`group bg-[#16161d] border border-[#2a2a3a] ${card.glow} rounded-2xl p-6 transition-all hover:shadow-xl flex flex-col gap-3`}>
            <div className="w-10 h-10 bg-[#1e1e28] rounded-xl flex items-center justify-center">
              {card.icon}
            </div>
            <div>
              <h3 className="font-bold text-white">{card.title}</h3>
              <p className="text-[#6b6b80] text-xs mt-0.5">{card.desc}</p>
            </div>
            <div className="flex items-center justify-between mt-auto pt-2 border-t border-[#2a2a3a]">
              <span className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">{card.count}</span>
              <ArrowRight size={14} className="text-[#3a3a4a] group-hover:text-white transition-colors" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
