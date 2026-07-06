"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { gqlRequest } from "@/lib/gqlClient";
import { BookOpen, Mail, Lock, User, ArrowRight } from "lucide-react";

const REGISTER = `mutation Register($input: RegisterInput!) {
  register(input: $input) { token user { id name email role } }
}`;

export default function SignupPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const data = await gqlRequest<{ register: { token: string; user: { id: string; name: string; email: string; role: string } } }>(REGISTER, { input: form });
      login(data.register.token, data.register.user);
      router.push("/books");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-900/40">
              <BookOpen size={22} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Create account</h1>
            <p className="text-[#6b6b80] text-sm mt-1">Join BookBazaar for free</p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-800/50 text-red-400 px-4 py-3 rounded-xl text-sm mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: "name", label: "Full Name", type: "text", placeholder: "John Doe", icon: <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3a3a4a]" /> },
              { key: "email", label: "Email", type: "email", placeholder: "you@example.com", icon: <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3a3a4a]" /> },
              { key: "password", label: "Password", type: "password", placeholder: "Min. 6 characters", icon: <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3a3a4a]" /> },
            ].map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-xs font-semibold text-[#6b6b80] uppercase tracking-wider">{field.label}</label>
                <div className="relative">
                  {field.icon}
                  <input type={field.type} placeholder={field.placeholder} required minLength={field.key === "password" ? 6 : 1}
                    value={form[field.key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] pl-10 pr-4 py-3 rounded-xl outline-none transition-colors text-sm" />
                </div>
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white py-3 rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/30 disabled:opacity-50 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Create Account</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="text-center text-sm text-[#6b6b80] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
