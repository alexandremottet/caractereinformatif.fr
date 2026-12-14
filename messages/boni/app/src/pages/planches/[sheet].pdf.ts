import { join } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { sheetPdf } from 'planche-pdf';
import { sheets, type Sheet, type Sticker } from '../../data/stickers';

// build runs from the app folder
const item = ({ slug, image }: Sticker) => ({ file: join(process.cwd(), 'src/assets/stickers', `${slug}.png`), width: image.width, height: image.height });

export const getStaticPaths: GetStaticPaths = () => sheets.map((sheet) => ({ params: { sheet: sheet.id }, props: { sheet } }));

export const GET: APIRoute = async ({ props }) => {
  const { once, cycle } = props.sheet as Sheet;
  return new Response(await sheetPdf({ once: once.map(item), cycle: cycle.map(item) }), { headers: { 'Content-Type': 'application/pdf' } });
};
