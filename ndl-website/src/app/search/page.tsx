import { Suspense } from "react";
import Link from "next/link";
import BookCard from "@/components/BookCard";
import SearchBar from "@/components/SearchBar";
import { searchNDL } from "@/lib/ndl-api";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

async function SearchResults({
  query,
  page,
}: {
  query: string;
  page: number;
}) {
  const startRecord = (page - 1) * 20 + 1;

  let result;
  try {
    result = await searchNDL(query, startRecord, 20);
  } catch (err) {
    return (
      <div className="text-center py-16 text-stone-500">
        <p className="text-lg font-medium">検索中にエラーが発生しました。</p>
        <p className="text-sm mt-1 text-stone-400">
          {err instanceof Error ? err.message : "不明なエラー"}
        </p>
      </div>
    );
  }

  if (result.books.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-4">🔍</p>
        <p className="text-lg font-medium text-stone-700">
          「{query}」に一致する書籍が見つかりませんでした。
        </p>
        <p className="text-sm text-stone-400 mt-2">
          別のキーワードでお試しください。
        </p>
      </div>
    );
  }

  const totalPages = Math.ceil(result.totalResults / 20);

  return (
    <div>
      <p className="text-sm text-stone-500 mb-6">
        約{" "}
        <span className="font-semibold text-stone-700">
          {result.totalResults.toLocaleString()}
        </span>{" "}
        件中 {startRecord}–{Math.min(startRecord + result.books.length - 1, result.totalResults)} 件表示
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-10">
        {result.books.map((book) => (
          <BookCard key={book.id || book.pid} book={book} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}`}
              className="px-4 py-2 rounded-lg border border-stone-200 text-sm hover:bg-stone-50 transition-colors"
            >
              ← 前のページ
            </Link>
          )}

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <Link
                  key={p}
                  href={`/search?q=${encodeURIComponent(query)}&page=${p}`}
                  className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm transition-colors
                    ${p === page
                      ? "bg-indigo-600 text-white font-semibold"
                      : "border border-stone-200 hover:bg-stone-50 text-stone-600"
                    }`}
                >
                  {p}
                </Link>
              );
            })}
          </div>

          {page < totalPages && (
            <Link
              href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}`}
              className="px-4 py-2 rounded-lg border border-stone-200 text-sm hover:bg-stone-50 transition-colors"
            >
              次のページ →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div>
      <div className="h-4 bg-stone-100 rounded w-48 mb-6 animate-pulse" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-stone-100 animate-pulse">
            <div className="aspect-[3/4]" />
            <div className="p-3 space-y-2">
              <div className="h-3 bg-stone-200 rounded w-4/5" />
              <div className="h-3 bg-stone-200 rounded w-3/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", page = "1" } = await searchParams;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Search bar */}
      <div className="mb-8 max-w-xl">
        <SearchBar defaultValue={q} size="md" />
      </div>

      {q ? (
        <>
          <h1 className="text-xl font-semibold text-stone-800 mb-4">
            「<span className="text-indigo-700">{q}</span>」の検索結果
          </h1>
          <Suspense fallback={<SearchSkeleton />}>
            <SearchResults query={q} page={pageNum} />
          </Suspense>
        </>
      ) : (
        <div className="text-center py-20 text-stone-400">
          <p className="text-5xl mb-4">📚</p>
          <p className="text-lg">キーワードを入力して検索してください。</p>
        </div>
      )}
    </div>
  );
}
