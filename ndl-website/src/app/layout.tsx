import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "月読 — NDL デジタルライブラリ",
  description:
    "国立国会図書館デジタルコレクションを検索・閲覧できる日本語文献ビューア。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full flex flex-col bg-[#faf9f7]">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-400">
          <p>
            書誌データは{" "}
            <a
              href="https://ndlsearch.ndl.go.jp"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-indigo-500"
            >
              国立国会図書館サーチ API
            </a>{" "}
            より取得。画像は NDL デジタルコレクション IIIF API より配信。
          </p>
        </footer>
      </body>
    </html>
  );
}
