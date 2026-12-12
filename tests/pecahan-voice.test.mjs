import test from "node:test";
import assert from "node:assert/strict";
import {readPecahanVoice,savePecahanVoice,startPecahanNarration} from "../src/lib/pecahanVoicePreference.mjs";
function listeners() {
  const handlers=new Map();
  return {
    addEventListener(k,fn){handlers.set(k,fn)},
    removeEventListener(k,fn){if(handlers.get(k)===fn)handlers.delete(k)},
    emit(k,init={}){handlers.get(k)?.({type:k,isTrusted:true,...init})},
  };
}
test("Default Hidup; simpan Mati secara berasingan mengikut profil",()=>{
  const data=new Map(), storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.equal(readPecahanVoice("murid-a",storage),true);
  savePecahanVoice("murid-a",false,storage);
  assert.equal(readPecahanVoice("murid-a",storage),false);
  assert.equal(readPecahanVoice("murid-b",storage),true);
  savePecahanVoice("murid-a",true,storage);
  assert.equal(readPecahanVoice("murid-a",storage),true);
  assert.equal(readPecahanVoice("murid-a",{getItem(){throw Error()}}),true);
});
test("Sapaan automatik selepas gambar sedia; henti dan tidak ulang apabila berpindah",async()=>{
  const art={...listeners(),complete:false};
  let plays=0,pauses=0;
  const stop=startPecahanNarration({node:{play(){plays++;return Promise.resolve()},pause(){pauses++}},
    artwork:art,onBlocked(){assert.fail("suara sepatutnya mula")}});
  assert.equal(plays,0);art.complete=true;art.emit("load");await Promise.resolve();art.emit("error");assert.equal(plays,1);
  stop();art.emit("load");assert.equal(plays,1);assert.equal(pauses,1);
});
test("Automain disekat: cuba semula hanya pada sentuhan yang sesuai, bukan butang navigasi",async()=>{
  const scope=listeners();let plays=0,blocked=0;
  const stop=startPecahanNarration({node:{play(){return ++plays===1?Promise.reject({name:"NotAllowedError"}):Promise.resolve()},pause(){}},scope,
    onBlocked(){blocked++},retryOnGesture:true});
  await Promise.resolve();
  assert.equal(blocked,1);
  scope.emit("pointerup",{target:{closest:()=>true}});assert.equal(plays,1);
  scope.emit("pointerup",{isTrusted:false});assert.equal(plays,1);
  scope.emit("pointerup");assert.equal(plays,2);
  await Promise.resolve();stop();scope.emit("pointerup");assert.equal(plays,2);
});
