// Shared, types-only contracts between apps/api and apps/web.
// Update these BEFORE changing an API contract. Use `import type` so nothing
// from this package is needed at runtime.

export interface Section {
  id: string;
  heading: string;
  body: string;
}

/** GET /api/content */
export interface Content {
  title: string;
  tagline: string;
  sections: Section[];
}

/** One entry of GET /api/logs */
export interface LogEntry {
  timestamp: string; // ISO 8601
  route: string; // "METHOD /path"
  message: string;
}
