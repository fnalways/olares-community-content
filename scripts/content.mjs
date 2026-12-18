import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const fields = new Set(['title', 'url', 'cover', 'image_alt', 'discussion_url', 'position', 'published']);
const site = 'https://www.olares.com';
export function httpsUrl(value) {
  if (typeof value !== 'string' || /[\\\x00-\x20\x7f]/.test(value)) return false;
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password; }
  catch { return false; }
}
export function validDiscussion(value) {
  if (value === '') return true;
  if (typeof value !== 'string') return false;
  if (!value.startsWith('/t/') && !value.startsWith('/forum/t/') && !httpsUrl(value)) return false;
  try {
    const u = new URL(value, site);
    return u.origin === site && /^\/(?:forum\/)?t\/(?:[^/]+\/)?[1-9]\d*(?:\/[1-9]\d*)?\/?$/.test(u.pathname) && !u.search && !u.hash;
  } catch { return false; }
}
export function validateCard(card, filename, root) {
  const fail = (message) => { throw new Error(`${filename}: ${message}`); };
  if (!card || typeof card !== 'object' || Array.isArray(card)) fail('Expected a card object');
  for (const key of Object.keys(card)) if (!fields.has(key)) fail(`Unknown field: ${key}`);
  for (const key of fields) if (!(key in card)) fail(`Missing field: ${key}`);
  if (typeof card.title !== 'string' || !card.title.trim() || card.title.length > 180) fail('title must contain 1–180 characters');
  if (!httpsUrl(card.url) || card.url.length > 2048) fail('url must be a complete HTTPS address without spaces or credentials');
  if (typeof card.image_alt !== 'string' || card.image_alt.length > 250) fail('image_alt must be text, at most 250 characters');
  if (!validDiscussion(card.discussion_url) || card.discussion_url.length > 2048) fail('discussion_url must be empty or an Olares public topic URL/path without query parameters');
  if (!Number.isInteger(card.position) || card.position < 0 || card.position > 9999) fail('position must be a whole number from 0 to 9999');
  if (typeof card.published !== 'boolean') fail('published must be true or false, without quotes');
  if (typeof card.cover !== 'string' || !/^images\/[a-zA-Z0-9][a-zA-Z0-9_-]*\.(?:png|jpg|jpeg|webp)$/.test(card.cover)) fail('cover must be images/filename.png, .jpg, .jpeg or .webp (no spaces)');
  const imagePath = path.join(root, card.cover);
  if (!fs.existsSync(imagePath) || fs.lstatSync(imagePath).isSymbolicLink()) fail(`Cover not found: ${card.cover}`);
  const image = fs.readFileSync(imagePath);
  if (image.length > 5 * 1024 * 1024) fail('Cover must be no larger than 5 MB');
  const ext = path.extname(card.cover).toLowerCase();
  const png = image.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpeg = image[0] === 255 && image[1] === 216 && image[2] === 255;
  const webp = image.toString('ascii',0,4) === 'RIFF' && image.toString('ascii',8,12) === 'WEBP';
  if (!(ext === '.png' ? png : ext === '.webp' ? webp : jpeg)) fail('Cover contents do not match the file extension');
  return { ...card, title: card.title.trim() };
}
export function readCards(directory, root) {
  const names = fs.readdirSync(directory).filter(n => /\.ya?ml$/.test(n)).sort();
  if (names.length > 100) throw new Error('Maximum 100 cards, including unpublished cards');
  return names.map(name => {
    const file = path.join(directory, name);
    if (fs.lstatSync(file).isSymbolicLink()) throw new Error(`${name}: symbolic links are not supported`);
    const document = YAML.parseDocument(fs.readFileSync(file, 'utf8'));
    if (document.errors.length) throw new Error(`${name}: ${document.errors[0].message}`);
    return validateCard(document.toJS({ maxAliasCount: 0 }), name, root);
  });
}
export function makeFeed(cards, baseUrl) {
  return {
    version: 1,
    cards: cards.filter(c => c.published).sort((a,b) => a.position - b.position).map(c => ({
      title: c.title, url: c.url, image: new URL(c.cover, baseUrl).href,
      image_alt: c.image_alt, discussion_url: c.discussion_url,
      position: c.position, published: true,
    })),
  };
}
