export interface NDLBook {
  id: string;           // Persistent ID (e.g. "info:ndljp/pid/123456")
  pid: string;          // Numeric PID extracted from id
  title: string;
  creator: string[];    // Author(s)
  publisher: string;
  pubDate: string;
  description: string;
  subject: string[];
  thumbnailUrl: string;
  digitalUrl: string;
  format: string;
  language: string;
  isOnline: boolean;
}

export interface NDLSearchResult {
  books: NDLBook[];
  totalResults: number;
  startRecord: number;
  nextRecordPosition: number | null;
}

export interface IIIFManifest {
  "@id": string;
  label: string;
  sequences: IIIFSequence[];
  metadata?: Array<{ label: string; value: string }>;
}

export interface IIIFSequence {
  canvases: IIIFCanvas[];
}

export interface IIIFCanvas {
  "@id": string;
  label: string;
  width: number;
  height: number;
  images: IIIFImage[];
}

export interface IIIFImage {
  resource: {
    "@id": string;
    width: number;
    height: number;
    service: {
      "@id": string;
    };
  };
}
