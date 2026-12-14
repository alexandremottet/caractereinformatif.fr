import { readFile } from 'node:fs/promises';
import { PDFDocument, type PDFImage } from 'pdf-lib';

// png on disk, size in pixels at 300 dpi
export type SheetItem = { file: string; width: number; height: number };
// `once` placed first, then `cycle` repeated until the page is full
export type Sheet = { once: SheetItem[]; cycle: SheetItem[] };

// pdf points: 72 per inch
const MM = 72 / 25.4;
const PX = 72 / 300;
const PAGE = { w: 210 * MM, h: 297 * MM };
const MARGIN = 5 * MM;
const EPSILON = 0.01;

const size = (item: SheetItem) => ({ w: item.width * PX, h: item.height * PX });

// no gap between items; cycle items must share one size
function layout({ once, cycle }: Sheet) {
  const width = PAGE.w - 2 * MARGIN + EPSILON;
  const height = PAGE.h - 2 * MARGIN + EPSILON;
  const cell = size(cycle[0]);
  const placed: { item: SheetItem; x: number; y: number; w: number; h: number }[] = [];
  let count = 0;
  const fill = (x: number, y: number) => placed.push({ item: cycle[count++ % cycle.length], x, y, ...cell });
  let y = 0;
  // big item on the left, stacked cycle items beside it
  for (const item of once) {
    const big = size(item);
    placed.push({ item, x: 0, y, ...big });
    for (let x = big.w; x + cell.w <= width; x += cell.w) {
      for (let dy = 0; dy + cell.h <= big.h + EPSILON; dy += cell.h) fill(x, y + dy);
    }
    y += big.h;
  }
  if (y > height) throw new Error('sheet does not fit on one A4 page');
  for (; y + cell.h <= height; y += cell.h) {
    for (let x = 0; x + cell.w <= width; x += cell.w) fill(x, y);
  }
  return placed;
}

// one A4 page, items at real size, block centered
export async function sheetPdf(sheet: Sheet): Promise<Uint8Array> {
  const placed = layout(sheet);
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([PAGE.w, PAGE.h]);
  const left = (PAGE.w - Math.max(...placed.map((p) => p.x + p.w))) / 2;
  const top = (PAGE.h - Math.max(...placed.map((p) => p.y + p.h))) / 2;
  const images = new Map<string, PDFImage>();
  for (const { item, x, y, w, h } of placed) {
    if (!images.has(item.file)) images.set(item.file, await pdf.embedPng(await readFile(item.file)));
    page.drawImage(images.get(item.file)!, { x: left + x, y: PAGE.h - top - y - h, width: w, height: h });
  }
  return pdf.save();
}
