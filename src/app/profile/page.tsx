"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { User, Mail, Shield, Package, LogOut } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const { user, token, logout } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!token) router.push("/login"); }, [token]);
  if (!user) return null;

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* Profile Card */}
      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center mb-4 shadow-xl shadow-violet-900/40">
            <User size={34} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">{user.name}</h1>
          <span className={`mt-2 text-xs font-bold px-3 py-1 rounded-full border ${user.role === "ADMIN" ? "bg-violet-950/60 text-violet-300 border-violet-800/40" : "bg-emerald-950/50 text-emerald-400 border-emerald-800/40"}`}>
            {user.role}
          </span>
        </div>

        <div className="space-y-3">
          {[
            { icon: <Mail size={16} className="text-violet-400" />, label: "Email", value: user.email },
            { icon: <Shield size={16} className="text-violet-400" />, label: "Role", value: user.role.charAt(0) + user.role.slice(1).toLowerCase() },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-3 bg-[#1e1e28] border border-[#2a2a3a] px-4 py-3 rounded-xl">
              {row.icon}
              <div>
                <p className="text-[10px] text-[#6b6b80] uppercase tracking-wider">{row.label}</p>
                <p className="text-sm text-[#e8e8f0] font-medium">{row.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <Link href="/orders" className="flex items-center justify-between bg-[#16161d] border border-[#2a2a3a] hover:border-violet-700/60 px-5 py-4 rounded-2xl transition-all group">
        <div className="flex items-center gap-3">
          <Package size={18} className="text-violet-400" />
          <span className="text-sm font-semibold text-[#e8e8f0]">My Orders</span>
        </div>
        <span className="text-[#3a3a4a] group-hover:text-violet-400 transition-colors text-lg">→</span>
      </Link>

      {/* Logout */}
      <button onClick={() => { logout(); router.push("/"); }}
        className="w-full flex items-center justify-center gap-2 bg-red-950/40 hover:bg-red-950/60 border border-red-800/40 hover:border-red-700/60 text-red-400 py-3 rounded-2xl font-semibold text-sm transition-all">
        <LogOut size={16} /> Sign Out
      </button>
    </div>
  );
}
