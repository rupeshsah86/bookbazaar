"use client";
import { useEffect, useState } from "react";
import { gqlRequest } from "@/lib/gqlClient";
import { useAuth } from "@/context/AuthContext";
import { Trash2, Plus, Pencil, BookOpen, X } from "lucide-react";

const GET_BOOKS = `query { books { id title author price stock category { name } } }`;
const GET_CATS = `query { categories { id name } }`;
const ADD_BOOK = `mutation AddBook($input: BookInput!) { addBook(input: $input) { id title } }`;
const UPDATE_BOOK = `mutation UpdateBook($id: ID!, $input: BookInput!) { updateBook(id: $id, input: $input) { id title } }`;
const DELETE_BOOK = `mutation DeleteBook($id: ID!) { deleteBook(id: $id) }`;

type Book = { id: string; title: string; author: string; price: number; stock: number; category: { name: string } };
type Category = { id: string; name: string };
type BookForm = { title: string; author: string; description: string; price: string; imageUrl: string; stock: string; categoryId: string };
const EMPTY: BookForm = { title: "", author: "", description: "", price: "", imageUrl: "", stock: "", categoryId: "" };

const Input = ({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">{label}</label>
    <input {...props} className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-3 py-2.5 rounded-xl outline-none transition-colors text-sm" />
  </div>
);

export default function AdminBooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [form, setForm] = useState<BookForm>(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchBooks = () => gqlRequest<{ books: Book[] }>(GET_BOOKS, {}, token!).then((d) => setBooks(d.books));
  useEffect(() => {
    fetchBooks();
    gqlRequest<{ categories: Category[] }>(GET_CATS).then((d) => setCats(d.categories));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) };
    editId ? await gqlRequest(UPDATE_BOOK, { id: editId, input }, token!) : await gqlRequest(ADD_BOOK, { input }, token!);
    setForm(EMPTY); setEditId(null); setShowForm(false); fetchBooks();
  };

  const deleteBook = async (id: string) => {
    if (!confirm("Delete this book?")) return;
    await gqlRequest(DELETE_BOOK, { id }, token!); fetchBooks();
  };

  const startEdit = (book: Record<string, unknown>) => {
    setForm({ title: book.title as string, author: book.author as string, description: (book.description ?? "") as string, price: (book.price as number).toString(), imageUrl: (book.imageUrl ?? "") as string, stock: (book.stock as number).toString(), categoryId: (book.categoryId ?? "") as string });
    setEditId(book.id as string); setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookOpen size={22} className="text-violet-400" />
          <h1 className="text-2xl font-bold text-white">Manage Books</h1>
        </div>
        <button onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-violet-900/30">
          <Plus size={16} /> Add Book
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="bg-[#16161d] border border-violet-700/40 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-white">{editId ? "Edit Book" : "Add New Book"}</h2>
            <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-[#1e1e28] rounded-lg transition-colors text-[#6b6b80] hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Title" placeholder="Book title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input label="Author" placeholder="Author name" required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <Input label="Price (₹)" type="number" step="0.01" placeholder="299.00" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Input label="Stock" type="number" placeholder="50" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            <Input label="Image URL" placeholder="https://..." required value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="sm:col-span-2" />
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">Category</label>
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] px-3 py-2.5 rounded-xl outline-none transition-colors text-sm">
                <option value="">Select Category</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">Description</label>
              <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Book description..."
                className="w-full bg-[#1e1e28] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] px-3 py-2.5 rounded-xl outline-none transition-colors text-sm resize-none" />
            </div>
            <div className="sm:col-span-2 flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white py-2.5 rounded-xl font-semibold text-sm transition-all">
                {editId ? "Update Book" : "Add Book"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 bg-[#1e1e28] hover:bg-[#252530] border border-[#2a2a3a] text-[#a0a0b8] rounded-xl text-sm font-semibold transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a2a3a]">
              {["Title", "Author", "Category", "Price", "Stock", "Actions"].map((h) => (
                <th key={h} className="px-5 py-3.5 text-left text-[10px] font-semibold text-[#6b6b80] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e1e28]">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-[#1e1e28] transition-colors">
                <td className="px-5 py-3.5 font-medium text-[#e8e8f0]">{book.title}</td>
                <td className="px-5 py-3.5 text-[#6b6b80]">{book.author}</td>
                <td className="px-5 py-3.5">
                  <span className="text-[10px] font-semibold bg-violet-950/50 text-violet-300 border border-violet-800/40 px-2 py-0.5 rounded-full">{book.category.name}</span>
                </td>
                <td className="px-5 py-3.5 font-bold text-violet-300">₹{book.price.toFixed(2)}</td>
                <td className="px-5 py-3.5 text-[#a0a0b8]">{book.stock}</td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(book as never)} className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-blue-950/40 rounded-lg transition-colors"><Pencil size={14} /></button>
                    <button onClick={() => deleteBook(book.id)} className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-lg transition-colors"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {books.length === 0 && <p className="text-center text-[#6b6b80] py-12">No books yet. Add your first book!</p>}
      </div>
    </div>
  );
}
