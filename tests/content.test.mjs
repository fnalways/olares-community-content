import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateCard, readCards, makeFeed } from '../scripts/content.mjs';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'featured-fixtures-'));
fs.mkdirSync(path.join(root, 'images'));
fs.writeFileSync(path.join(root, 'images/lares-guide.png'), Buffer.from([137,80,78,71,13,10,26,10]));
after(() => fs.rmSync(root, { recursive: true, force: true }));
const good = () => ({ title: 'Guide', url: 'https://www.olares.com/docs/?utm_source=forum', cover: 'images/lares-guide.png', image_alt: '', discussion_url: '', position: 10, published: true });

test('repository content validates without requiring specific sample cards', () => {
 assert.doesNotThrow(() => readCards(`content/${process.env.FEATURED_CHANNEL || 'preview'}`, process.cwd()));
});
test('publishing filters drafts, orders cards and builds absolute image URLs', () => {
 const result = makeFeed([good(), { ...good(), title: 'Draft', published: false }, { ...good(), title: 'First', position: 1 }], 'https://raw.githubusercontent.com/fnalways/olares-community-content/preview-data/');
 assert.deepEqual(result.cards.map(c => c.title), ['First', 'Guide']);
 assert.equal(result.cards[0].discussion_url, '');
 assert.equal(result.cards[0].image, 'https://raw.githubusercontent.com/fnalways/olares-community-content/preview-data/images/lares-guide.png');
 assert.match(result.cards[0].url, /utm_source=forum/);
 assert.deepEqual(makeFeed([], 'https://example.com/'), { version: 1, cards: [] });
});
test('validation catches bad field names, missing covers and common editing errors', () => {
 for (const change of [{ published: 'false' }, { position: '10' }, { position: -1 }, { title: '' }, { title: 'x'.repeat(181) }, { image_alt: null }, { cover: '../secret.png' }, { cover: 'images/missing.png' }, { url: 'http://example.com' }, { url: 'javascript:alert(1)' }, { url: 'https://name:secret@example.com' }, { published: true, hidden: true }]) {
  assert.throws(() => validateCard({ ...good(), ...change }, 'card.yml', root));
 }
 const missing = good(); delete missing.published;
 assert.throws(() => validateCard(missing, 'card.yml', root), /Missing field/);
});
test('discussion permits blank or Olares topic links only', () => {
 for (const value of ['', '/t/test/42', '/t/42', '/forum/t/test/42', 'https://www.olares.com/forum/t/test/42']) assert.doesNotThrow(() => validateCard({ ...good(), discussion_url: value }, 'card.yml', root));
 for (const value of ['/admin', '//evil.example/t/42', 'https://evil.example/forum/t/42', '/t/test/42?token=secret']) assert.throws(() => validateCard({ ...good(), discussion_url: value }, 'card.yml', root));
});
test('unpublished cards still validate before deployment', () => {
 assert.throws(() => validateCard({ ...good(), published: false, cover: 'images/missing.png' }, 'draft.yml', root));
});
test('YAML duplicate fields and invalid image bytes fail validation', () => {
 const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'featured-test-'));
 try {
  fs.writeFileSync(path.join(tmp, 'card.yml'), 'title: A\ntitle: B\n');
  assert.throws(() => readCards(tmp, root), /unique|map|key/i);
  fs.mkdirSync(path.join(tmp, 'images'));
  fs.writeFileSync(path.join(tmp, 'images/lares-guide.png'), '<html>not an image</html>');
  assert.throws(() => validateCard(good(), 'card.yml', tmp), /contents/);
 } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
