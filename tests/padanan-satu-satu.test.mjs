import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PADANAN_LATIHAN,PADANAN_JARAK,mulaPadanan,padananSelesai,sentuhObjek,beriPetunjuk} from "../src/lib/padananSatuSatu.mjs";
test("needs a top and a bottom fruit, cannot reuse either fruit, and can choose any partner",()=>{
 const model=PADANAN_LATIHAN[0];let s=mulaPadanan();
 s=sentuhObjek(s,model,"bawah",6);
 assert.equal(s.pesan,"atas-dahulu");assert.equal(s.pasangan.length,0);
 assert.deepEqual(beriPetunjuk(s,model),{baris:"atas",index:0});
 s=sentuhObjek(s,model,"atas",3);
 assert.equal(beriPetunjuk(s,model).baris,"bawah");
 s=sentuhObjek(s,model,"bawah",6);
 assert.deepEqual(s.pasangan,[{atas:3,bawah:6}]);
 assert.equal(sentuhObjek(s,model,"atas",3),s);
 assert.equal(sentuhObjek(s,model,"bawah",6),s);
});
test("four pairs finish 4 to 7 (three left) and 4 to 4 (none left)",()=>{
 for(const model of PADANAN_LATIHAN){
  let s=mulaPadanan();
  for(let i=0;i<4;i++){s=sentuhObjek(s,model,"atas",i);s=sentuhObjek(s,model,"bawah",i);}
  assert.equal(padananSelesai(s,model),true);assert.equal(beriPetunjuk(s,model),null);
  assert.equal(model.bawah-s.pasangan.length,model.bawah===7?3:0);
 }
 assert.equal(PADANAN_JARAK.atas,PADANAN_JARAK.bawah);
});
test("this pilot has no student submission or wallet path, and the launch route is under AdminRoute",()=>{
 const read=name=>readFileSync(new URL(name,import.meta.url),"utf8");
 const page=read("../src/pages/AdminPadananPreview.jsx");
 assert.doesNotMatch(page,/\.invoke\(|onCoreComplete|child_session_token|CoinTransaction/);
 const app=read("../src/App.jsx");
 assert.match(app,/<Route element=\{<AdminRoute \/>\}>[\s\S]*?path="\/admin\/content-studio\/banyak-sedikit-pilot"[\s\S]*?\n\s*<\/Route>/);
});
