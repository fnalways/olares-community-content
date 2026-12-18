import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCards, makeFeed } from './content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const channel = process.env.FEATURED_CHANNEL || 'preview';
if (!['preview', 'live'].includes(channel)) throw new Error('FEATURED_CHANNEL must be preview or live');
const output = path.join(root, '_site', channel);
const base = `https://raw.githubusercontent.com/fnalways/olares-community-content/${channel}-data/`;
// Validate before replacing generated output. A failed CI run never deploys.
const cards = readCards(path.join(root, 'content', channel), root);
const feed = makeFeed(cards, base);
feed.source_commit = process.env.GITHUB_SHA || null;
const json = JSON.stringify(feed, null, 2) + '\n';
if (Buffer.byteLength(json, 'utf8') > 256_000) throw new Error('Featured data exceeds 256 KB; shorten the cards before publishing');
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(path.join(output, 'images'), { recursive: true });
for (const card of cards.filter(c => c.published)) {
  fs.copyFileSync(path.join(root, card.cover), path.join(output, card.cover));
}
fs.writeFileSync(path.join(output, 'featured.json'), json);
console.log(`Validated ${cards.length} cards. Published ${feed.cards.length} to ${channel}-data/featured.json.`);
