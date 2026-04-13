import { Suspense } from "react";
import SearchBar from "@/components/SearchBar";
import BookCard from "@/components/BookCard";
import { getFeaturedBooks } from "@/lib/ndl-api";
import type { NDLBook } from "@/lib/types";

async function FeaturedBooks() {
  let books: NDLBook[] = [];
  try {
    books = await getFeaturedBooks();
  } catch {
    books = [];
  }

  if (books.length === 0) {
    return (
      <p className="text-center text-stone-400 py-12">
        書籍データを読み込めませんでした。検索をお試しください。
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {books.map((book) => (
        <BookCard key={book.id || book.pid} book={book} />
      ))}
    </div>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-stone-100 animate-pulse">
          <div className="aspect-[3/4]" />
          <div className="p-3 space-y-2">
            <div className="h-3 bg-stone-200 rounded w-4/5" />
            <div className="h-3 bg-stone-200 rounded w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-indigo-900 to-indigo-800 text-white">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm text-indigo-200 mb-6 border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
            国立国会図書館 デジタルコレクション
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight">
            月読
            <span className="block text-2xl sm:text-3xl font-light text-indigo-200 mt-1">
              日本の古典・文学を、無料で読む。
            </span>
          </h1>

          <p className="text-indigo-200 text-base sm:text-lg mb-10 leading-relaxed max-w-xl mx-auto">
            NDL デジタルコレクション所蔵の図書・雑誌・古典籍を検索し、
            ブラウザ上でそのまま閲覧できます。
          </p>

          <div className="max-w-xl mx-auto">
            <SearchBar size="lg" />
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap gap-6 justify-center text-sm text-stone-500">
          {[
            { label: "デジタル化図書", value: "約 28 万点" },
            { label: "古典籍", value: "約 8 万点" },
            { label: "OCR テキスト付き", value: "約 2.23 億画像" },
            { label: "無料・登録不要", value: "✓" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span className="font-semibold text-stone-800">{item.value}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured books */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-stone-800">
            おすすめの作品
          </h2>
          <a
            href="/search?q=小説"
            className="text-sm text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            もっと見る →
          </a>
        </div>
        <Suspense fallback={<FeaturedSkeleton />}>
          <FeaturedBooks />
        </Suspense>
      </section>

      {/* Feature cards */}
      <section className="bg-white border-t border-stone-200">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <h2 className="text-lg font-semibold text-stone-800 mb-8 text-center">
            できること
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: "🔍",
                title: "全文検索",
                desc: "タイトル・著者・キーワードで 280 万点以上の書誌データを横断検索。",
              },
              {
                icon: "📖",
                title: "オンライン閲覧",
                desc: "著作権保護期間が終了した図書・古典籍をブラウザ上でページ送り閲覧。",
              },
              {
                icon: "🏛",
                title: "NDL 直リンク",
                desc: "国立国会図書館デジタルコレクションの元ページへワンクリックで移動。",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-stone-100 p-6 hover:border-indigo-200 hover:shadow-sm transition-all"
              >
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-stone-800 mb-1">{f.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
