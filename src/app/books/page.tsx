"use client";
import { useEffect, useState, useCallback } from "react";
import BookCard from "@/components/books/BookCard";
import { gqlRequest } from "@/lib/gqlClient";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";

const GET_BOOKS = `query GetBooks($filter: BookFilter) {
  books(filter: $filter) { id title author price imageUrl rating category { name } }
}`;
const GET_CATS = `query { categories { id name } }`;

type Book = { id: string; title: string; author: string; price: number; imageUrl: string; rating: number; category: { name: string } };
type Category = { id: string; name: string };

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    const filter = {
      ...(search && { search }),
      ...(categoryId && { categoryId }),
      ...(sortBy && { sortBy }),
      ...(minPrice && { minPrice: parseFloat(minPrice) }),
      ...(maxPrice && { maxPrice: parseFloat(maxPrice) }),
    };
    const data = await gqlRequest<{ books: Book[] }>(GET_BOOKS, { filter });
    setBooks(data.books);
    setLoading(false);
  }, [search, categoryId, sortBy, minPrice, maxPrice]);

  useEffect(() => {
    gqlRequest<{ categories: Category[] }>(GET_CATS).then((d) => setCats(d.categories));
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const SelectField = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) => (
    <div className="space-y-1.5">
      <label className="text-[10px] font-semibold uppercase tracking-widest text-[#6b6b80]">{label}</label>
      <div className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-[#1e1e28] border border-[#2a2a3a] text-[#e8e8f0] text-sm px-3 py-2 rounded-lg outline-none focus:border-violet-600 transition-colors pr-8">
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b6b80] pointer-events-none" />
      </div>
    </div>
  );

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-52 flex-shrink-0 space-y-6">
        <div className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={14} className="text-violet-400" />
            <span className="text-xs font-bold text-[#e8e8f0] uppercase tracking-wider">Filters</span>
          </div>
          <SelectField
            label="Category"
            value={categoryId}
            onChange={setCategoryId}
            options={[{ value: "", label: "All Categories" }, ...cats.map((c) => ({ value: c.id, label: c.name }))]}
          />
          <SelectField
            label="Sort By"
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: "newest", label: "Newest First" },
              { value: "price_asc", label: "Price: Low → High" },
              { value: "price_desc", label: "Price: High → Low" },
              { value: "rating", label: "Top Rated" },
            ]}
          />
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-widest text-[#6b6b80]">Price Range (₹)</label>
            <div className="flex gap-2">
              <input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-[#1e1e28] border border-[#2a2a3a] text-[#e8e8f0] text-sm px-3 py-2 rounded-lg outline-none focus:border-violet-600 transition-colors placeholder-[#3a3a4a]" />
              <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-[#1e1e28] border border-[#2a2a3a] text-[#e8e8f0] text-sm px-3 py-2 rounded-lg outline-none focus:border-violet-600 transition-colors placeholder-[#3a3a4a]" />
            </div>
          </div>
          {(categoryId || minPrice || maxPrice) && (
            <button onClick={() => { setCategoryId(""); setMinPrice(""); setMaxPrice(""); }}
              className="w-full text-xs text-violet-400 hover:text-violet-300 border border-violet-800/40 hover:border-violet-700/60 py-2 rounded-lg transition-colors">
              Clear Filters
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 space-y-5">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6b6b80]" />
          <input
            placeholder="Search by title, author, or category..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#16161d] border border-[#2a2a3a] focus:border-violet-600 text-[#e8e8f0] placeholder-[#3a3a4a] pl-11 pr-4 py-3 rounded-xl outline-none transition-colors text-sm"
          />
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-xs text-[#6b6b80]">
            Showing <span className="text-violet-400 font-semibold">{books.length}</span> books
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-[#16161d] border border-[#2a2a3a] rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-24 text-[#3a3a4a]">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-semibold text-[#6b6b80]">No books found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {books.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
        )}
      </div>
    </div>
  );
}
