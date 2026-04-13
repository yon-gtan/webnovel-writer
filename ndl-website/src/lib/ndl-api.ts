import { XMLParser } from "fast-xml-parser";
import type { NDLBook, NDLSearchResult, IIIFManifest } from "./types";

const SRU_BASE = "https://ndlsearch.ndl.go.jp/api/sru";
const IIIF_BASE = "https://dl.ndl.go.jp/api/iiif";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  isArray: (name) =>
    ["record", "subject", "creator", "srw:record", "dc:subject", "dc:creator"].includes(name),
});

function extractText(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object" && val !== null) {
    const obj = val as Record<string, unknown>;
    if ("#text" in obj) return String(obj["#text"]);
    if ("value" in obj) return String(obj["value"]);
  }
  return "";
}

function extractArray(val: unknown): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(extractText).filter(Boolean);
  return [extractText(val)].filter(Boolean);
}

function parsePid(identifier: unknown): string {
  const ids = extractArray(identifier);
  for (const id of ids) {
    const m = id.match(/info:ndljp\/pid\/(\d+)/);
    if (m) return m[1];
  }
  return "";
}

function buildThumbnail(pid: string): string {
  if (!pid) return "";
  return `https://dl.ndl.go.jp/api/iiif/${pid}/manifest`;
}

function parseRecord(recordData: Record<string, unknown>): NDLBook | null {
  // Navigate the DC namespace wrapper
  const dcndl =
    (recordData["dcndl:BibAdminResource"] as Record<string, unknown>) ||
    (recordData["dcndl:BibResource"] as Record<string, unknown>) ||
    recordData;

  const rdfDesc =
    (dcndl["rdf:RDF"] as Record<string, unknown>)?.[
      "rdf:Description"
    ] as Record<string, unknown> | undefined;

  const src = (rdfDesc || dcndl) as Record<string, unknown>;

  const title =
    extractText(src["dc:title"] || src["dcterms:title"] || src["title"]) ||
    extractText(src["rdfs:label"]);
  if (!title) return null;

  const pid = parsePid(src["dc:identifier"] || src["identifier"] || src["owl:sameAs"]);

  const creator = extractArray(src["dc:creator"] || src["creator"]);
  const publisher = extractText(src["dc:publisher"] || src["publisher"]);
  const pubDate = extractText(
    src["dc:date"] || src["dcterms:issued"] || src["date"]
  );
  const description = extractText(src["dc:description"] || src["description"]);
  const subject = extractArray(src["dc:subject"] || src["subject"]);
  const format = extractText(src["dc:format"] || src["format"]);
  const language = extractText(src["dc:language"] || src["language"]);

  const rawId = extractText(
    src["dc:identifier"] || src["identifier"] || src["owl:sameAs"]
  );

  const digitalUrl = pid
    ? `https://dl.ndl.go.jp/pid/${pid}`
    : rawId.startsWith("http")
    ? rawId
    : "";

  const isOnline = digitalUrl.includes("dl.ndl.go.jp");

  return {
    id: rawId || pid,
    pid,
    title,
    creator,
    publisher,
    pubDate,
    description,
    subject,
    thumbnailUrl: pid
      ? `https://dl.ndl.go.jp/api/iiif/${pid}/R0000001/full/200,/0/default.jpg`
      : "",
    digitalUrl,
    format,
    language,
    isOnline,
  };
}

export async function searchNDL(
  query: string,
  startRecord = 1,
  maximumRecords = 20
): Promise<NDLSearchResult> {
  const params = new URLSearchParams({
    operation: "searchRetrieve",
    version: "1.2",
    query: `title="${query}" OR creator="${query}" OR anywhere="${query}"`,
    startRecord: String(startRecord),
    maximumRecords: String(maximumRecords),
    recordSchema: "dcndl",
  });

  const url = `${SRU_BASE}?${params}`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`NDL API error: ${res.status}`);

  const xml = await res.text();
  const parsed = parser.parse(xml);

  const root =
    parsed["srw:searchRetrieveResponse"] ||
    parsed["searchRetrieveResponse"] ||
    parsed;

  const total = Number(
    root["srw:numberOfRecords"] || root["numberOfRecords"] || 0
  );
  const nextPos =
    root["srw:nextRecordPosition"] || root["nextRecordPosition"];

  const records: unknown[] =
    root["srw:records"]?.["srw:record"] ||
    root["records"]?.["record"] ||
    [];

  const books: NDLBook[] = [];
  for (const rec of records) {
    const r = rec as Record<string, unknown>;
    const rawRecordData = r["srw:recordData"] as Record<string, unknown> | undefined;
    const data =
      rawRecordData?.["srw:record"] ||
      rawRecordData ||
      r["recordData"] ||
      r;
    if (data && typeof data === "object") {
      const book = parseRecord(data as Record<string, unknown>);
      if (book) books.push(book);
    }
  }

  return {
    books,
    totalResults: total,
    startRecord,
    nextRecordPosition: nextPos ? Number(nextPos) : null,
  };
}

export async function getIIIFManifest(pid: string): Promise<IIIFManifest> {
  const url = `${IIIF_BASE}/${pid}/manifest`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`IIIF manifest error: ${res.status}`);
  return res.json();
}

export function getIIIFPageUrl(
  pid: string,
  page: number,
  width = 800
): string {
  const seq = String(page).padStart(7, "0");
  return `${IIIF_BASE}/${pid}/R${seq}/full/${width},/0/default.jpg`;
}

export async function getFeaturedBooks(): Promise<NDLBook[]> {
  // Curated searches to show on homepage
  const queries = ["夏目漱石", "芥川龍之介", "宮沢賢治"];
  const allBooks: NDLBook[] = [];
  for (const q of queries) {
    try {
      const result = await searchNDL(q, 1, 4);
      allBooks.push(...result.books.filter((b) => b.pid));
    } catch {
      // silently skip failed queries
    }
  }
  return allBooks.slice(0, 9);
}
