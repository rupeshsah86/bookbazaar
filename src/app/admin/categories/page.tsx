"use client";
import { useEffect, useState } from "react";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { Plus, Trash2, Tag } from "lucide-react";

const GET_CATS = `query { categories { id name } }`;
const ADD_CAT = `mutation AddCat($name: String!) { addCategory(name: $name) { id name } }`;
const DEL_CAT = `mutation DelCat($id: ID!) { deleteCategory(id: $id) }`;
type Category = { id: string; name: string };

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");

  const fetch = () => gqlRequest<{ categories: Category[] }>(GET_CATS).then((d) => setCats(d.categories));
  useEffect(() => { fetch(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await gqlRequest(ADD_CAT, { name }, token!);
    setName(""); fetch();
  };
  const del = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    await gqlRequest(DEL_CAT, { id }, token!); fetch();
  };

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center gap-3">
        <Tag size={22} className="text-violet-400" />
        <h1 className="text-2xl font-bold text-white">Manage Categories</h1>
      </div>

      <form onSubmit={add} className="flex gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" required
          className="flex-1 bg-[#16161d] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-4 py-2.5 rounded-xl outline-none transition-colors text-sm" />
        <button type="submit"
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-violet-900/30">
          <Plus size={16} /> Add
        </button>
      </form>

      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl overflow-hidden">
        {cats.length === 0 ? (
          <p className="text-center text-[#6b6b80] py-10 text-sm">No categories yet</p>
        ) : (
          <div className="divide-y divide-[#1e1e28]">
            {cats.map((cat) => (
              <div key={cat.id} className="flex justify-between items-center px-5 py-3.5 hover:bg-[#1e1e28] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-violet-500 rounded-full" />
                  <span className="font-medium text-[#e8e8f0] text-sm">{cat.name}</span>
                </div>
                <button onClick={() => del(cat.id)} className="p-1.5 text-[#3a3a4a] hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
