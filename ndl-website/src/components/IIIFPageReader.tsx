"use client";

import { useState, useCallback } from "react";
import Image from "next/image";

interface Props {
  pid: string;
  totalPages: number;
  title: string;
}

export default function IIIFPageReader({ pid, totalPages, title }: Props) {
  const [page, setPage] = useState(1);
  const [imgError, setImgError] = useState(false);

  const pageUrl = useCallback(
    (p: number) => {
      const seq = String(p).padStart(7, "0");
      return `https://dl.ndl.go.jp/api/iiif/${pid}/R${seq}/full/800,/0/default.jpg`;
    },
    [pid]
  );

  function goTo(p: number) {
    if (p < 1 || p > totalPages) return;
    setPage(p);
    setImgError(false);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Page image */}
      <div className="relative w-full max-w-2xl bg-stone-100 rounded-xl overflow-hidden shadow-md">
        {imgError ? (
          <div className="flex flex-col items-center justify-center aspect-[3/4] text-stone-400">
            <span className="text-5xl mb-3">📄</span>
            <p className="text-sm">画像を読み込めませんでした</p>
            <a
              href={`https://dl.ndl.go.jp/pid/${pid}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 text-sm text-indigo-600 underline"
            >
              NDL で開く →
            </a>
          </div>
        ) : (
          <Image
            key={pageUrl(page)}
            src={pageUrl(page)}
            alt={`${title} — ${page} ページ目`}
            width={800}
            height={1130}
            className="w-full h-auto"
            unoptimized
            priority={page === 1}
            onError={() => setImgError(true)}
          />
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => goTo(1)}
          disabled={page === 1}
          className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="最初のページ"
        >
          «
        </button>
        <button
          onClick={() => goTo(page - 1)}
          disabled={page === 1}
          className="px-4 py-2 rounded-lg border border-stone-200 text-sm text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          ← 前
        </button>

        <div className="flex items-center gap-1 text-sm text-stone-600">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={page}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              if (!isNaN(v)) goTo(v);
            }}
            className="w-14 text-center border border-stone-300 rounded-lg py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <span className="text-stone-400">/ {totalPages}</span>
        </div>

        <button
          onClick={() => goTo(page + 1)}
          disabled={page === totalPages}
          className="px-4 py-2 rounded-lg border border-stone-200 text-sm text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          次 →
        </button>
        <button
          onClick={() => goTo(totalPages)}
          disabled={page === totalPages}
          className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="最後のページ"
        >
          »
        </button>
      </div>

      <a
        href={`https://dl.ndl.go.jp/pid/${pid}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-stone-400 hover:text-indigo-500 transition-colors"
      >
        国立国会図書館デジタルコレクションで開く ↗
      </a>
    </div>
  );
}
