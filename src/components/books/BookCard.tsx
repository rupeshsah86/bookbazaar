"use client";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

type Book = { id: string; title: string; author: string; price: number; imageUrl: string; rating: number; category: { name: string } };

export default function BookCard({ book }: { book: Book }) {
  return (
    <Link href={`/books/${book.id}`} className="group bg-[#16161d] border border-[#2a2a3a] hover:border-violet-700/60 rounded-2xl overflow-hidden flex flex-col transition-all hover:shadow-xl hover:shadow-violet-900/20 hover:-translate-y-0.5">
      <div className="relative h-52 bg-[#1e1e28] overflow-hidden">
        <Image
          src={book.imageUrl}
          alt={book.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#16161d]/60 to-transparent" />
        <span className="absolute top-3 left-3 bg-[#0f0f13]/80 backdrop-blur-sm text-violet-300 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border border-violet-800/40">
          {book.category.name}
        </span>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-[#e8e8f0] text-sm leading-snug line-clamp-2 group-hover:text-white transition-colors">
          {book.title}
        </h3>
        <p className="text-[#6b6b80] text-xs mt-1">{book.author}</p>
        <div className="flex items-center gap-1 mt-2">
          {[1,2,3,4,5].map((s) => (
            <Star key={s} size={11} className={s <= Math.round(book.rating) ? "text-amber-400 fill-amber-400" : "text-[#2a2a3a] fill-[#2a2a3a]"} />
          ))}
          <span className="text-[#6b6b80] text-[10px] ml-1">{book.rating.toFixed(1)}</span>
        </div>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="text-violet-300 font-bold text-sm">₹{book.price.toFixed(2)}</span>
          <span className="text-[10px] font-semibold bg-violet-950/60 text-violet-300 border border-violet-800/40 px-2.5 py-1 rounded-lg group-hover:bg-violet-900/60 transition-colors">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
