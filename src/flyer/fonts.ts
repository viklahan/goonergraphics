import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

type Font = { name: string; data: ArrayBuffer; weight: 400 | 500 | 600 | 700; style: "normal" };

const FILES: [string, string, Font["weight"]][] = [
  ["Anton", "Anton-Regular.ttf", 400],
  ["Oswald", "Oswald-500.ttf", 500],
  ["Oswald", "Oswald-600.ttf", 600],
  ["Oswald", "Oswald-700.ttf", 700],
  ["Inter", "Inter-400.ttf", 400],
  ["Inter", "Inter-600.ttf", 600],
  ["JBMono", "JetBrainsMono-400.ttf", 400],
  ["JBMono", "JetBrainsMono-700.ttf", 700],
];

let fonts: Promise<Font[]> | null = null;

/** Static font instances (Satori cannot use variable fonts). Loaded once per server instance. */
export function loadFonts(): Promise<Font[]> {
  fonts ??= Promise.all(
    FILES.map(async ([name, file, weight]) => {
      const buf = await readFile(path.join(process.cwd(), "assets", "fonts", file));
      return { name, data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, weight, style: "normal" as const };
    }),
  );
  return fonts;
}
