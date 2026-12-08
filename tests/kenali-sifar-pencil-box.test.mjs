import test from "node:test";
import assert from "node:assert/strict";
import { PENCIL_IDS, isPencilBoxCard, isOutsidePencilBox, isPencilDrag, removePencil } from "../src/lib/kenaliSifarPencilBox.mjs";

test("activity replaces only the concrete two-pencil card", () => {
  const card = { text: "Letak dua pensel dalam kotak, kemudian keluarkan satu demi satu sehingga kotak itu kosong." };
  assert.equal(isPencilBoxCard(0, card), true);
  assert.equal(isPencilBoxCard(1, card), false);
  assert.equal(isPencilBoxCard(0, { text: card.text.replace("dua", "lima") }), false);
  assert.equal(isPencilBoxCard(0, { text: "Bakul Adam kosong." }), false);
  assert.equal(isPencilBoxCard(0, null), false);
});

test("each pencil can be removed once, in either order, then reset to two", () => {
  for (const order of [[1, 2], [2, 1]]) {
    const one = removePencil(PENCIL_IDS, order[0]);
    assert.deepEqual(one, [order[1]]);
    assert.equal(removePencil(one, order[0]), one);
    const empty = removePencil(one, order[1]);
    assert.deepEqual(empty, []);
    assert.equal(removePencil(empty, order[1]), empty);
    assert.deepEqual(PENCIL_IDS, [1, 2]);
  }
});

test("small pointer drift is a tap; dropping outside removes but inside does not on narrow and wide layouts", () => {
  assert.equal(isPencilDrag(4, 5), false);
  assert.equal(isPencilDrag(12, 0), true);
  assert.equal(isOutsidePencilBox(0, 0, null), false);
  for (const width of [270, 448]) {
    const b = { left: 10, top: 20, width, height: width * 128 / 240 };
    assert.equal(isOutsidePencilBox(b.left + width * .82, b.top + b.height * .6, b), true);
    assert.equal(isOutsidePencilBox(b.left + width * .45, b.top + b.height * .4, b), false);
    assert.equal(isOutsidePencilBox(b.left + width * .45, b.top - 1, b), true);
  }
});
