"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  defaultValue?: string;
  size?: "md" | "lg";
}

export default function SearchBar({ defaultValue = "", size = "md" }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  const isLg = size === "lg";

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="タイトル・著者・キーワードで検索…"
          className={`w-full rounded-full border border-stone-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all
            ${isLg ? "py-4 pl-6 pr-16 text-base" : "py-2.5 pl-5 pr-12 text-sm"}`}
        />
        <button
          type="submit"
          className={`absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors flex items-center justify-center
            ${isLg ? "w-10 h-10" : "w-8 h-8"}`}
        >
          <svg
            className={isLg ? "w-5 h-5" : "w-4 h-4"}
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

      {/* Quick tags */}
      {isLg && (
        <div className="flex flex-wrap gap-2 mt-3 justify-center">
          {["夏目漱石", "芥川龍之介", "源氏物語", "万葉集", "宮沢賢治", "太宰治"].map(
            (tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setQ(tag);
                  router.push(`/search?q=${encodeURIComponent(tag)}`);
                }}
                className="text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors border border-indigo-100"
              >
                {tag}
              </button>
            )
          )}
        </div>
      )}
    </form>
  );
}
