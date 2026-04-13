"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-xl font-bold tracking-tight text-indigo-700">
            月読
          </span>
          <span className="text-xs text-stone-400 font-medium hidden sm:block">
            NDL Digital Library
          </span>
        </Link>

        <form onSubmit={handleSubmit} className="flex-1 max-w-md">
          <div className="relative">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="タイトル・著者で検索…"
              className="w-full rounded-full border border-stone-300 bg-stone-50 py-1.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-indigo-600"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </form>

        <nav className="hidden md:flex items-center gap-5 text-sm text-stone-600">
          <Link href="/search?q=小説" className="hover:text-indigo-600 transition-colors">
            小説
          </Link>
          <Link href="/search?q=歴史" className="hover:text-indigo-600 transition-colors">
            歴史
          </Link>
          <Link href="/search?q=詩歌" className="hover:text-indigo-600 transition-colors">
            詩歌
          </Link>
        </nav>

        <a
          href="https://dl.ndl.go.jp"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto shrink-0 text-xs text-stone-400 hover:text-indigo-500 transition-colors"
        >
          NDL ↗
        </a>
      </div>
    </header>
  );
}
