// slug: file name in src/assets/stickers, also read from disk for the PDF sheets
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/stickers/*.png', { eager: true });

// version: set only on stickers that exist in several wordings
export type Sticker = { slug: string; image: ImageMetadata; title: string; text: string; version?: string };

const sticker = (slug: string, title: string, text: string, version?: string): Sticker => ({
  slug,
  image: files[`../assets/stickers/${slug}.png`].default,
  title,
  text,
  version,
});

export const stickers = [
  sticker('rappel-ordre', 'Rappel à l’ordre : pied à terre', 'On demande souvent au cycliste de mettre pied à terre. Ici, le rappel vaut aussi pour l’automobiliste, qui pousse sa voiture.'),
  sticker('piste-pas-parking', 'Une piste n’est pas un parking, bisous', 'Pour les véhicules garés sur une piste cyclable. Le message est ferme, la signature est tendre.'),
  sticker('joli-creneau', 'Joli créneau sur une piste cyclable', 'Un compliment ironique pour un stationnement réussi, mais au mauvais endroit.'),
];

export const versions = [
  { id: 'heureux-ses', label: 'Heureux·ses' },
  { id: 'heureux', label: 'Heureux' },
  { id: 'heureuses', label: 'Heureuses' },
];

export const stickersHeureux = versions.flatMap(({ id, label }) => [
  sticker(`${id}-arc-en-ciel`, `${label} en vélo`, 'Aucun reproche ici, juste le plaisir de rouler. Version arc-en-ciel années 90.', id),
  sticker(`${id}-pop-retro`, `${label} en vélo`, 'Le même message, en couleurs pop rétro.', id),
]);

export const affiches = [
  sticker('attaque-velo', 'L’attaque du vélo tueur', 'Une fausse affiche de film d’horreur : la panique devant le vélo, et le compteur du sticker, « 0 personnes tuées, source ONISR ».'),
];

// A4 sheet: `once` placed first, then `cycle` repeated until the page is full
export type Sheet = { id: string; once: Sticker[]; cycle: Sticker[] };

export const sheets: Sheet[] = [
  { id: 'complete', once: affiches, cycle: [...stickers, ...stickersHeureux] },
  { id: 'stickers', once: [], cycle: stickers },
  { id: 'en-velo', once: [], cycle: stickersHeureux },
  ...versions.map(({ id }) => ({ id, once: [], cycle: stickersHeureux.filter((item) => item.version === id) })),
  { id: 'affiches', once: [], cycle: affiches },
  // one sheet per item, id is its slug
  ...[...stickers, ...stickersHeureux, ...affiches].map((item) => ({ id: item.slug, once: [], cycle: [item] })),
];
