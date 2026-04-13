import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { searchNDL, getIIIFManifest } from "@/lib/ndl-api";
import IIIFPageReader from "@/components/IIIFPageReader";
import type { NDLBook, IIIFManifest } from "@/lib/types";

interface BookPageProps {
  params: Promise<{ id: string }>;
}

async function getBookByPid(pid: string): Promise<NDLBook | null> {
  try {
    // Search by NDL PID identifier
    const result = await searchNDL(`info:ndljp/pid/${pid}`, 1, 1);
    if (result.books.length > 0) return result.books[0];
    // Fallback: search by PID number
    const r2 = await searchNDL(pid, 1, 1);
    return r2.books.find((b) => b.pid === pid) ?? null;
  } catch {
    return null;
  }
}

async function BookDetailContent({ pid }: { pid: string }) {
  const [book, manifest] = await Promise.allSettled([
    getBookByPid(pid),
    getIIIFManifest(pid),
  ]);

  const bookData = book.status === "fulfilled" ? book.value : null;
  const manifestData: IIIFManifest | null =
    manifest.status === "fulfilled" ? manifest.value : null;

  const totalPages = manifestData?.sequences?.[0]?.canvases?.length ?? 0;
  const title =
    bookData?.title ||
    (manifestData?.label as string) ||
    `PID: ${pid}`;

  if (!bookData && !manifestData) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">📭</p>
        <p className="text-lg font-medium text-stone-700">
          書籍情報を取得できませんでした
        </p>
        <p className="text-sm text-stone-400 mt-2">
          PID: {pid}
        </p>
        <a
          href={`https://dl.ndl.go.jp/pid/${pid}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-indigo-600 underline text-sm"
        >
          NDL デジタルコレクションで直接確認 →
        </a>
      </div>
    );
  }

  // Extract IIIF metadata
  const iiifMeta = manifestData?.metadata ?? [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-stone-400 mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-indigo-600 transition-colors">
          ホーム
        </Link>
        <span>/</span>
        {bookData && (
          <>
            <Link
              href={`/search?q=${encodeURIComponent(bookData.creator[0] || bookData.title)}`}
              className="hover:text-indigo-600 transition-colors"
            >
              {bookData.creator[0] || "検索"}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-stone-600 truncate max-w-xs">{title}</span>
      </nav>

      <div className="grid lg:grid-cols-[280px_1fr] gap-8">
        {/* Left: cover + metadata */}
        <div className="space-y-6">
          {/* Cover */}
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-50 to-stone-100 shadow-md">
            <Image
              src={`https://dl.ndl.go.jp/api/iiif/${pid}/R0000001/full/400,/0/default.jpg`}
              alt={title}
              fill
              className="object-cover"
              unoptimized
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>

          {/* Open in NDL button */}
          <a
            href={`https://dl.ndl.go.jp/pid/${pid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            NDL で開く ↗
          </a>

          {/* Metadata */}
          {bookData && (
            <div className="space-y-3 text-sm">
              {[
                { label: "著者", value: bookData.creator.join(", ") },
                { label: "出版者", value: bookData.publisher },
                { label: "出版年", value: bookData.pubDate },
                { label: "形式", value: bookData.format },
                { label: "言語", value: bookData.language },
              ]
                .filter((m) => m.value)
                .map((m) => (
                  <div key={m.label}>
                    <dt className="text-xs text-stone-400 uppercase tracking-wide mb-0.5">
                      {m.label}
                    </dt>
                    <dd className="text-stone-700">{m.value}</dd>
                  </div>
                ))}

              {bookData.subject.length > 0 && (
                <div>
                  <dt className="text-xs text-stone-400 uppercase tracking-wide mb-1">
                    件名
                  </dt>
                  <dd className="flex flex-wrap gap-1">
                    {bookData.subject.slice(0, 6).map((s) => (
                      <Link
                        key={s}
                        href={`/search?q=${encodeURIComponent(s)}`}
                        className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors border border-indigo-100"
                      >
                        {s}
                      </Link>
                    ))}
                  </dd>
                </div>
              )}
            </div>
          )}

          {/* IIIF manifest metadata fallback */}
          {!bookData && iiifMeta.length > 0 && (
            <div className="space-y-2 text-sm">
              {iiifMeta.slice(0, 6).map((m) => (
                <div key={m.label}>
                  <dt className="text-xs text-stone-400 uppercase tracking-wide mb-0.5">
                    {m.label}
                  </dt>
                  <dd className="text-stone-700">{m.value}</dd>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: title + description + reader */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-stone-900 leading-snug mb-2">
              {title}
            </h1>
            {bookData?.creator && bookData.creator.length > 0 && (
              <p className="text-stone-500 text-sm">
                {bookData.creator.join(" / ")}
              </p>
            )}
            {bookData?.description && (
              <p className="mt-3 text-sm text-stone-600 leading-relaxed border-l-2 border-indigo-200 pl-3">
                {bookData.description}
              </p>
            )}
          </div>

          {/* Page reader */}
          {totalPages > 0 ? (
            <div className="rounded-2xl border border-stone-100 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-stone-700 mb-4">
                閲覧 — {totalPages} ページ
              </h2>
              <IIIFPageReader
                pid={pid}
                totalPages={totalPages}
                title={title}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-stone-100 bg-stone-50 p-6 text-center">
              <p className="text-stone-400 text-sm">
                このコンテンツはオンライン閲覧に対応していません。
              </p>
              <a
                href={`https://dl.ndl.go.jp/pid/${pid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-indigo-600 text-sm underline"
              >
                NDL デジタルコレクションで確認 →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse">
          <div className="grid lg:grid-cols-[280px_1fr] gap-8">
            <div className="space-y-4">
              <div className="aspect-[3/4] rounded-2xl bg-stone-100" />
              <div className="h-10 rounded-xl bg-stone-100" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 rounded bg-stone-100 w-3/4" />
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-8 rounded bg-stone-100 w-3/4" />
              <div className="h-4 rounded bg-stone-100 w-1/2" />
              <div className="aspect-[4/3] rounded-2xl bg-stone-100" />
            </div>
          </div>
        </div>
      }
    >
      <BookDetailContent pid={id} />
    </Suspense>
  );
}
