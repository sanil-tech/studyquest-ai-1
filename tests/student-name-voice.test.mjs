import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { build } from "esbuild";
import { cloudLedaNameRequest, nameVoiceDigest, validatedSpokenNickname } from "../base44/shared/studentNameVoice.mjs";

test("only a short saved nickname can become a Cloud Leda script",async()=>{
  assert.equal(validatedSpokenNickname("  Nisa  Aminah "), "Nisa Aminah");
  for(const input of ["Nisa 123","nisa@mail","Nama\nArahan lain","<script>","",null]){
    assert.equal(validatedSpokenNickname(input),"");
  }
  assert.deepEqual(cloudLedaNameRequest("Nisa").voice,{languageCode:"ms-MY",name:"Leda",modelName:"gemini-3.1-flash-tts-preview"});
  assert.notEqual(await nameVoiceDigest("pupil-a","Nisa"),await nameVoiceDigest("pupil-b","Nisa"));
  assert.notEqual(await nameVoiceDigest("pupil-a","Nisa"),await nameVoiceDigest("pupil-a","Aina"));
});

test("private pronunciation activation, adult ownership, clip reuse, rename and signed child read",async()=>{
  const output=await build({entryPoints:["base44/functions/studentNameVoice/entry.ts"],bundle:true,write:false,format:"cjs",platform:"node",
    plugins:[{name:"voice-test-services",setup(b){
      b.onResolve({filter:/^npm:@base44\/sdk/},()=>({path:"sdk",namespace:"test"}));
      b.onResolve({filter:/authGuard\.ts$/},()=>({path:"auth",namespace:"test"}));
      b.onLoad({filter:/.*/,namespace:"test"},args=>({contents:args.path==="sdk"
        ?"export const createClientFromRequest = request => globalThis.voiceTestClient(request);"
        :"export const verifyChildSessionToken = async token => token==='valid-fixture-token' ? {role:'student',sub:'child-a'} : null;"}));
    }}]});
  let handler;
  const env={};
  const keys=generateKeyPairSync("rsa",{modulusLength:2048,privateKeyEncoding:{type:"pkcs8",format:"pem"},publicKeyEncoding:{type:"spki",format:"pem"}});
  const origFetch=globalThis.fetch;
  let generated=0;
  const transmitted=[];
  const payload=Buffer.concat([Buffer.from("RIFF0000WAVE"),Buffer.alloc(100)]).toString("base64");
  let pupil={id:"child-a",nickname:"Nisa",app_role:"student",is_child_account:true,status:"active"};
  let rows=[];
  let linked=true;
  const db={
    User:{get:async id=>id==="child-a"?pupil:{id,app_role:"parent"}},
    ParentChildRelationship:{filter:async ({parent_id})=>linked&&parent_id==="parent-a"?[{parent_id,child_id:"child-a",status:"active"}]:[]},
    StudentNameVoice:{
      filter:async ({student_id})=>rows.filter(r=>r.student_id===student_id).map(r=>({...r})),
      create:async patch=>{const row={...patch,id:"cache"};rows.push(row);return {...row};},
      delete:async id=>{rows=rows.filter(row=>row.id!==id);},
      updateMany:async (f,op)=>{
        const row=rows.find(row=>Object.entries(f).every(([k,v])=>row[k]===v));
        if(row)Object.assign(row,op.$set);
        return {success:true,updated:row?1:0};
      },
    },
  };
  try{
    globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handler=fn;}};
    globalThis.voiceTestClient=req=>({
      auth:{me:async()=>req.headers.get("x-fixture-actor")?{id:req.headers.get("x-fixture-actor")}:null},
      asServiceRole:{entities:db},
    });
    globalThis.fetch=async(url,req)=>{
      if(url==="https://oauth2.googleapis.com/token")return Response.json({access_token:"fake",expires_in:3600});
      assert.equal(url,"https://texttospeech.googleapis.com/v1/text:synthesize");
      const body=JSON.parse(req.body);
      assert.equal(body.voice.name,"Leda");
      assert.equal(body.voice.languageCode,"ms-MY");
      transmitted.push(body.input.text);
      generated++;
      return Response.json({audioContent:payload});
    };
    new Function(output.outputFiles[0].text)();
    const call=async (mode,actor,extra={})=>handler(new Request("https://localhost/voice",{
      method:"POST",headers:actor?{"x-fixture-actor":actor}:{},
      body:JSON.stringify({mode,student_id:"child-a",...extra}),
    }));
    assert.deepEqual(await (await call("prepare","parent-a")).json(),{status:"disabled"});
    assert.equal(generated,0);
    env.STUDYQUEST_CLOUD_LEDA_CHILD_USE_APPROVED="true";
    env.STUDYQUEST_CLOUD_LEDA_SERVICE_ACCOUNT_JSON=JSON.stringify({client_email:"fixture@example.test",private_key:keys.privateKey,project_id:"test-fixture"});
    assert.equal((await call("prepare","parent-unrelated")).status,403);
    assert.equal((await call("prepare","parent-a",{nickname:"Untrusted"})).status,403);
    assert.equal((await call("get",null)).status,403);
    assert.deepEqual(await (await call("prepare","parent-a")).json(),{status:"ready"});
    assert.deepEqual(await (await call("prepare","parent-a")).json(),{status:"ready"});
    assert.equal(generated,1);
    assert.equal((await call("get",null,{child_session_token:"valid-fixture-token",student_id:"other-child"})).status,403);
    const clip=await call("get",null,{child_session_token:"valid-fixture-token"});
    assert.match(clip.headers.get("Cache-Control"),/no-store/);
    assert.deepEqual(await clip.json(),{status:"ready",voice:"Leda",mime:"audio/wav",audio_b64:payload});
    pupil={...pupil,nickname:"Aina"};
    assert.deepEqual(await (await call("get","parent-a")).json(),{status:"missing"});
    assert.deepEqual(await (await call("prepare","parent-a")).json(),{status:"ready"});
    assert.deepEqual(transmitted,["Nisa","Aina"]);
    assert.equal(rows.length,1);
    linked=false;
    assert.equal((await call("get","parent-a")).status,403);
  }finally{
    globalThis.fetch=origFetch;
    delete globalThis.Deno;
    delete globalThis.voiceTestClient;
  }
});

import {joinLedaSamples,monoWav} from "../src/lib/composeStudentNameVoice.mjs";
import {ledaNameSlots} from "../src/data/kssr/tambahTolakLedaNameSlots.mjs";
test("a reusable name waveform is inserted twice without modifying the generic reading",async()=>{
  const generic=Float32Array.from({length:100},(_,i)=>i/100);
  const name=Float32Array.from([.5,.5,.5,.5,.5]);
  const joined=joinLedaSamples(generic,name,10,[10,2,6]);
  assert.ok(joined);
  assert.equal(joined.length,114);
  assert.deepEqual([...joined.slice(21,26)],[...name]);
  assert.deepEqual([...joined.slice(68,73)],[...name]);
  assert.equal(joinLedaSamples(generic,name,10,[12,2]),null);
  assert.equal(new DataView(await monoWav(joined,10).arrayBuffer()).getUint32(40,true),228);
  assert.deepEqual(ledaNameSlots("kenali-tambah","opening"),[18.2,.86,11.77]);
});
