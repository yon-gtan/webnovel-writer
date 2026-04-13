import Link from "next/link";
import Image from "next/image";
import type { NDLBook } from "@/lib/types";

interface Props {
  book: NDLBook;
}

export default function BookCard({ book }: Props) {
  const href = book.pid ? `/book/${book.pid}` : book.digitalUrl || "#";
  const isExternal = !book.pid && book.digitalUrl;
  const authors = book.creator.join(" / ") || "著者不明";
  const year = book.pubDate?.match(/\d{4}/)?.[0] ?? "";

  return (
    <Link
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="group flex flex-col bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[3/4] bg-gradient-to-br from-indigo-50 to-stone-100 overflow-hidden">
        {book.thumbnailUrl ? (
          <Image
            src={book.thumbnailUrl}
            alt={book.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl opacity-20">本</span>
          </div>
        )}
        {book.isOnline && (
          <span className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
            閲覧可
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        <h3 className="text-sm font-semibold text-stone-800 line-clamp-2 leading-snug group-hover:text-indigo-700 transition-colors">
          {book.title}
        </h3>
        <p className="text-xs text-stone-500 line-clamp-1">{authors}</p>
        {(book.publisher || year) && (
          <p className="text-xs text-stone-400 mt-auto pt-1">
            {[book.publisher, year].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
