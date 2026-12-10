import test from 'node:test';
import assert from 'node:assert/strict';
import {bonus,core} from '../src/data/susunanNombor.mjs';
import {numberBoardState} from '../src/lib/numberBoardTrack.mjs';
test('bonus selepas 88 keeps 89 hidden until selected and marks 88 as the reference',()=>{
  const q=bonus[1];
  assert.deepEqual(numberBoardState(q,[]),{values:[87,88,null,90],focus:1,active:2,resolved:undefined,caption:"Cari nombor yang hilang"});
  assert.deepEqual(numberBoardState(q,[89]),{values:[87,88,89,90],focus:1,active:undefined,resolved:2,caption:"Laluan lengkap"});
});
test('before has its reference one board to the right',()=>{
  assert.equal(numberBoardState(bonus[0],[]).focus,3);
});
test('positions have equal count and never expose unsorted answers',()=>{
  assert.deepEqual(numberBoardState(core[0],[]).values,[null,null,null,null]);
  assert.deepEqual(numberBoardState(core[0],[19,20]).values,[19,20,null,null]);
  assert.equal(numberBoardState(core[0],[19,20]).active,2);
});
test('last-gap board continues to accept three digit values',()=>{
  assert.deepEqual(numberBoardState(bonus[4],[100]).values,[70,80,90,100]);
});
