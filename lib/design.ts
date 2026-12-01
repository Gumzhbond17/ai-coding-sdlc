// Parses DESIGN.md (YAML front matter tokens + markdown body) so /design
// renders straight from the spec instead of duplicating its values.
import type { CSSProperties } from "react";
import { parse } from "yaml";
import source from "@/DESIGN.md";

export type Typography = {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: number | string;
  lineHeight?: number | string;
  letterSpacing?: string;
};

export type ComponentSpec = Record<string, string | number>;

type Tokens = {
  version?: string;
  name: string;
  description?: string;
  colors: Record<string, string>;
  typography: Record<string, Typography>;
  rounded: Record<string, string>;
  spacing: Record<string, string | number>;
  components: Record<string, ComponentSpec>;
};

const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
if (!match) throw new Error("DESIGN.md is missing its YAML front matter");

const data = parse(match[1]) as Partial<Tokens>;
export const tokens: Tokens = {
  name: data.name ?? "Design System",
  version: data.version,
  description: data.description,
  colors: data.colors ?? {},
  typography: data.typography ?? {},
  rounded: data.rounded ?? {},
  spacing: data.spacing ?? {},
  components: data.components ?? {},
};
const body = match[2];

/* ---------- token references ---------- */

const REF = /\{([\w-]+)\.([\w-]+)\}/g;

function lookup(group: string, key: string): unknown {
  return (tokens as unknown as Record<string, Record<string, unknown>>)[group]?.[key];
}

/** "{colors.primary}" → "#f6b31b"; references inside larger strings are replaced too. */
export function resolve(value: string | number): string {
  return String(value).replace(REF, (ref, group, key) => {
    const v = lookup(group, key);
    return typeof v === "string" || typeof v === "number" ? String(v) : ref;
  });
}

/** "{typography.button}" → Typography object (or undefined). */
export function resolveTypography(value: string | number | undefined): Typography | undefined {
  const m = typeof value === "string" ? /^\{typography\.([\w-]+)\}$/.exec(value) : null;
  return m ? tokens.typography[m[1]] : undefined;
}

export function typographyStyle(t: Typography | undefined): CSSProperties {
  if (!t) return {};
  return {
    fontFamily: t.fontFamily,
    fontSize: t.fontSize,
    fontWeight: t.fontWeight as CSSProperties["fontWeight"],
    lineHeight: t.lineHeight,
    letterSpacing: t.letterSpacing,
  };
}

/* ---------- markdown body ---------- */

/** Text of a `## ` section whose title contains `title` (numbering like "2." is ignored). */
export function section(title: string): string {
  const parts = body.split(/^## +/m).slice(1);
  const hit = parts.find((p) => p.split("\n", 1)[0].toLowerCase().includes(title.toLowerCase()));
  return hit ? hit.slice(hit.indexOf("\n") + 1) : "";
}

/** `### ` subsections of a section, in order. */
export function subsections(text: string): { title: string; text: string }[] {
  return text
    .split(/^### +/m)
    .slice(1)
    .map((p) => ({ title: p.split("\n", 1)[0].trim(), text: p.slice(p.indexOf("\n") + 1) }));
}

export function subsection(text: string, title: string): string {
  return subsections(text).find((s) => s.title.toLowerCase() === title.toLowerCase())?.text ?? "";
}

/** Top-level "- " bullets. */
export function bullets(text: string): string[] {
  return text
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2).trim());
}

/** First markdown table in `text`, without header separator. Row 0 is the header. */
export function table(text: string): string[][] {
  return text
    .split("\n")
    .filter((l) => l.trim().startsWith("|") && !/^\|[\s|:-]+\|$/.test(l.trim()))
    .map((l) =>
      l
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim()),
    );
}

/** Token names referenced as `{group.name}` in a string. */
export function refsIn(text: string, group: string): string[] {
  return [...text.matchAll(REF)].filter((m) => m[1] === group).map((m) => m[2]);
}

/** Map `{group.name}` in the first column of a table → the given column. */
export function tableLookup(text: string, group: string, column: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (const row of table(text).slice(1)) {
    for (const name of refsIn(row[0] ?? "", group)) out[name] = row[column] ?? "";
  }
  return out;
}
