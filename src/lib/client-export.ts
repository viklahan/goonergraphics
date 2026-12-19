"use client";

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "flyer";
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

/** Single-page A4 portrait PDF: the 4:5 flyer centred on a navy sheet with 10mm margins. */
export async function pngToA4Pdf(png: Blob): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pw = 210, ph = 297, margin = 10;
  doc.setFillColor(6, 54, 114);
  doc.rect(0, 0, pw, ph, "F");
  const maxW = pw - margin * 2, maxH = ph - margin * 2;
  let w = maxW, h = (w * 5) / 4;
  if (h > maxH) { h = maxH; w = (h * 4) / 5; }
  doc.addImage(await blobToDataUrl(png), "PNG", (pw - w) / 2, (ph - h) / 2, w, h, undefined, "FAST");
  return doc.output("blob");
}

export async function copyPng(png: Blob) {
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
}

/** Downscale a cutout so re-renders stay fast and well under request size limits. */
export async function shrinkPng(blob: Blob, maxH = 1400): Promise<Blob> {
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, maxH / bmp.height);
  if (scale === 1) return blob;
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/png"));
}

export { blobToDataUrl };
