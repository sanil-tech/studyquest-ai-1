import test from 'node:test';
import assert from 'node:assert/strict';
import { readRequiredReviewedBlocks } from '../base44/shared/readRequiredReviewedBlocks.mjs';
const expected = { id: 'correct', status: 'published' };
const match = x => x.id === expected.id && x.status === expected.status;

test('returns stored published content without retry on a healthy read', async () => {
  const rows = [expected];
  assert.equal(await readRequiredReviewedBlocks(async () => rows, match, () => assert.fail('unnecessary delay')), rows);
});
test('recovers after an upstream error and an empty result', async () => {
  const delays = [];
  let n = 0;
  assert.deepEqual(await readRequiredReviewedBlocks(async () => {
    n++;
    if (n === 1) throw Error('transient');
    return n === 2 ? [] : [expected];
  }, match, async ms => delays.push(ms)), [expected]);
  assert.deepEqual(delays, [180, 420]);
});
test('rejects missing, mismatched, draft and duplicated story blocks', async () => {
  const ineligible = [[], [{id:'other',status:'published'}], [{...expected,status:'draft'}], [expected,expected]];
  for (const rows of ineligible) assert.equal(await readRequiredReviewedBlocks(async () => rows, match, async () => {}), null);
});
