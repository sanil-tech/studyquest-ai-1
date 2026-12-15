import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const draft = JSON.parse(readFileSync(new URL('../../src/data/kssr/draf-studio-bab7.json', import.meta.url)));
const expected = ['7.1.1', '7.1.2', '7.1.3', '7.1.4', '7.2.1', '7.2.2', '7.2.3', '7.2.4', '7.3.1'];

test('kontrak rajah meliputi semua 200 demo, latihan, kad dan soalan', () => {
  const catalog = JSON.parse(readFileSync(new URL('../../src/data/kssr/draf-visual-bab7.json', import.meta.url)));
  const types = ['shape-grid','shape-sequence','shape-trace','shape-trace-gallery','shape-zones','shape-choice-bank','shape-composition','shape-pairs'];
  let count = 0;
  for (const lesson of draft) {
    for (const section of ['teroka','cuba','ingat','core','bonus']) {
      const group = catalog[lesson.id][section];
      assert.equal(group.length, lesson[section].length);
      for (const entry of group) {
        count++;
        assert.ok(types.includes(entry.type));
        if (section === 'core' || section === 'bonus') {
          assert.equal(entry.showResult, 'on-feedback');
          assert.ok(entry.accessibleBrief);
          if (entry.type === 'shape-trace') assert.equal(entry.stage, 'setup');
        }
      }
    }
  }
  assert.equal(count, 200);
});

test('semua sembilan subtopik ikut urutan buku', () => {
  assert.deepEqual(draft.flatMap(m => m.sp), expected);
  assert.equal(new Set(draft.map(m => m.id)).size, 9);
  assert.equal(draft.flatMap(m => m.teroka).length, 32);
  assert.equal(draft.flatMap(m => m.ingat).length, 42);
});

for (const lesson of draft) {
  test(lesson.title + ': sapaan, penutup, latihan dan kunci soalan', () => {
    assert.match(lesson.opening.greeting, /Hai, apa khabar/);
    assert.equal(lesson.closing.title, 'Misi Berjaya');
    assert.match(lesson.closing.text, /Terima kasih/);
    assert.equal(lesson.cuba.length, 4);
    assert.equal(lesson.core.length, 5);
    assert.equal(lesson.bonus.length, 5);
    for (const t of lesson.cuba) {
      assert.ok(t.prompt && t.hint && t.feedback);
      if (t.tapOrder) {
        assert.ok(t.tapOrder.every(x => t.items.includes(x)));
        assert.equal(t.answer, t.tapOrder.join(', '));
      } else {
        assert.ok(t.completion && t.mode);
      }
    }
    for (const q of [...lesson.core, ...lesson.bonus]) {
      assert.ok(q.ask && q.hint && q.why && q.visual.label);
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.ok(q.choices.includes(q.answer));
    }
  });
}

test('rekaan sendiri tidak terkunci pada satu jawapan', () => {
  for (const [index, mode] of [[3, 'creative-model-3d'], [7, 'creative-pattern-2d']]) {
    const t = draft[index].cuba.at(-1);
    assert.equal(t.mode, mode);
    assert.ok(t.completion.minPlaced >= 2);
    assert.ok(t.completion.maxPlaced <= 6);
    assert.equal(t.tapOrder, undefined);
    assert.equal(t.answer, undefined);
  }
});

test('penerimaan dua pasangan 7 sisi dan songsangan', () => {
  const t = draft[8].cuba.at(-1);
  const sides = {'Segi tiga': 3, 'Segi empat sama': 4, 'Segi empat tepat': 4};
  const actual = t.completion.acceptedPairs.flatMap(([a,b]) => t.completion.orderIndependent ? [[a,b],[b,a]] : [[a,b]]);
  for (const a of t.items) for (const b of t.items) {
    assert.equal(actual.some(([p,q]) => p === a && q === b), sides[a] + sides[b] === 7);
  }
  assert.equal(draft[8].cuba[2].sequence.length, 8);
  assert.equal(draft[8].cuba[2].sequence[7], null);
  assert.equal(draft[8].cuba[2].sequence[5], draft[8].cuba[2].answer);
});

test('metadata ilustrasi kekal sepadan dengan pasangan cerita dan kaedah interaksi', () => {
  const byId = id => draft.find(x => x.id === id);
  const pola = byId('pola-bentuk-3d');
  assert.match(pola.opening.artPrompt, /enam tapak.*kubus biru, silinder jingga, tapak kosong.*Hanya tapak ketiga kosong/);
  assert.match(pola.closing.artPrompt, /Aina telah mengisi tapak ketiga dengan kubus biru/);
  const model = byId('bina-bentuk-3d');
  assert.match(model.opening.artPrompt, /badan kuboid.*bumbung piramid.*masih berasingan/);
  assert.match(model.closing.artPrompt, /bumbung berada di atas badan/);
  assert.match(model.teroka[1].visual.label, /berpandu.*automatik.*Binaan bebas.*sentuhan blok, kemudian slot kosong/);
  const corak = byId('corak-bentuk-2d');
  assert.match(corak.opening.artPrompt, /lima kepingan rata.*tiga bulatan untuk tingkap/);
  assert.match(corak.closing.artPrompt, /papan yang sama.*tepat tiga tingkap bulat/);
  assert.match(byId('ciri-bentuk-3d').closing.artPrompt, /Adam.*permukaan rata pada kubus.*Suku.*permukaan melengkung pada bola/);
  assert.match(byId('kenali-bentuk-2d').closing.artPrompt, /Adam dan Aina.*empat kepingan/);
});
