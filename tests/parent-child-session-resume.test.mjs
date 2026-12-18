import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const creds=(sub,guardian_sub,exp=Date.now()+60_000)=>Buffer.from(JSON.stringify({role:"student",sub,guardian_sub,exp})).toString("base64url")+".fixture-not-a-real-signature";
test("only a matching, unexpired parent-verified child session resumes after a reload",async()=>{
 const storage=new Map();
 globalThis.sessionStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const before=await import("../src/lib/childSessionToken.js?before");
 const after=await import("../src/lib/childSessionToken.js?after");
 try {
  const tok=creds("m","parent");
  before.setParentChildSessionToken(tok,"parent","m");
  assert.equal(after.getChildSessionToken(),null);
  assert.equal(after.restoreParentChildSession("parent","m"),true);
  assert.equal(after.getChildSessionToken(),tok);
  for(const [parent,child] of [["other","m"],["parent","other"],["parent",null]]){
   before.setParentChildSessionToken(tok,"parent","m");
   assert.equal(after.restoreParentChildSession(parent,child),false);
   assert.equal(after.getChildSessionToken(),null);
   assert.equal(storage.size,0);
  }
  before.setParentChildSessionToken(creds("m","parent",Date.now()-1000),"parent","m");
  assert.equal(after.restoreParentChildSession("parent","m"),false);
  before.setChildSessionToken(creds("m",undefined));
  assert.equal(storage.size,0);
  before.setParentChildSessionToken(tok,"parent","m");
  before.clearChildSessionToken();
  assert.equal(storage.size,0);
  assert.equal(after.restoreParentChildSession("parent","m"),false);
 } finally { delete globalThis.sessionStorage; }
});
test("restoration follows auth.me and the server issues guardian-bound tokens only after PIN verification",async()=>{
 const [auth,login]=await Promise.all([
  readFile(new URL("../src/lib/AuthContext.jsx",import.meta.url),"utf8"),
  readFile(new URL("../base44/functions/childLogin/entry.ts",import.meta.url),"utf8"),
 ]);
 assert.match(auth,/await base44\.auth\.me\(\)[\s\S]*?currentUser\.app_role === "parent"[\s\S]*?restoreParentChildSession\(currentUser\.id,childId\)/);
 assert.match(login,/guardian\.id[\s\S]*?portalGuardianId = guardian\.id[\s\S]*?if \(!pinCheck\.valid && !pwdCheck\.valid\)[\s\S]*?signChildSessionToken\(user\.id, portalGuardianId\)/);
});
