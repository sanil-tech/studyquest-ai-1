import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { bentukStoryPattern } from '../../src/data/kssr/bentukStoryPattern.mjs';

for (const [id, a, b] of [
  ['pola-bentuk-3d', 'kubus', 'silinder'],
  ['pola-bentuk-2d', 'bulatan', 'segi-tiga'],
]) {
  test(id + ': gantian imej mengekalkan enam tempat; hanya tempat ketiga berubah', () => {
    const opening = bentukStoryPattern(id, false);
    const ending = bentukStoryPattern(id, true);
    assert.deepEqual(opening.tokens, [a, b, null, b, a, b]);
    assert.deepEqual(ending.tokens, [a, b, a, b, a, b]);
    assert.equal(opening.numbered, true);
    assert.notEqual(opening.tones[a], opening.tones[b]);
  });
}

test('Bina Model membezakan pemasangan berpandu dengan binaan bebas', () => {
  const drafts = JSON.parse(readFileSync(new URL('../../src/data/kssr/draf-studio-bab7.json', import.meta.url)));
  const model = drafts.find(x => x.id === 'bina-bentuk-3d');
  assert.match(model.teroka[1].say, /akan masuk ke tempatnya\./);
  assert.match(model.teroka[1].say, /Bila bina model sendiri, sentuh blok, kemudian sentuh tempat kosong\./);
  assert.equal(model.cuba.filter(q => q.tapOrder).length, 3);
  assert.equal(model.cuba[3].mode, 'creative-model-3d');
});

test('Selesaikan Cuba 1 tidak melukis hasil surihan sebelum maklum balas', () => {
  const diagrams = JSON.parse(readFileSync(new URL('../../src/data/kssr/draf-visual-bab7.json', import.meta.url)));
  const first = diagrams['selesaikan-bentuk'].cuba[0];
  assert.equal(first.form, 'kubus');
  assert.equal(first.result, 'segi-empat-sama');
  assert.equal(first.showResult, 'on-feedback');
});
