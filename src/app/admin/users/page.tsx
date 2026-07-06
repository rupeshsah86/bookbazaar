"use client";
import { useEffect, useState } from "react";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { Users } from "lucide-react";

const GET_USERS = `query { users { id name email role createdAt } }`;
type User = { id: string; name: string; email: string; role: string; createdAt: string };

export default function AdminUsersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    gqlRequest<{ users: User[] }>(GET_USERS, {}, token!).then((d) => setUsers(d.users));
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Users size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">All Users</h1>
        <span className="bg-[#1e1e28] border border-[#2a2a3a] text-[#6b6b80] text-xs font-semibold px-2.5 py-1 rounded-full">{users.length} total</span>
      </div>

      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a2a3a]">
              {["Name", "Email", "Role", "Joined"].map((h) => (
                <th key={h} className="px-5 py-3.5 text-left text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e1e28]">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-[#1e1e28] transition-colors">
                <td className="px-5 py-3.5 font-medium text-[#e8e8f0]">{user.name}</td>
                <td className="px-5 py-3.5 text-[#6b6b80]">{user.email}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${user.role === "ADMIN" ? "bg-violet-950/50 text-violet-300 border-violet-800/40" : "bg-emerald-950/50 text-emerald-400 border-emerald-800/40"}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-[#3a3a4a] font-mono text-xs">{new Date(user.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="text-center text-[#6b6b80] py-12">No users found</p>}
      </div>
    </div>
  );
}
