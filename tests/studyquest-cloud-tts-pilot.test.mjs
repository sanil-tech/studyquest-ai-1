import test from "node:test";
import assert from "node:assert/strict";
import {PILOT_PROJECT,PILOT_URL,pilotRequest,renderPilot} from "../scripts/studyquest-cloud-tts-pilot.mjs";
test("One fixed textbook example uses Leda with a Malaysia locale",()=>{
 const req=pilotRequest();
 assert.equal(req.voice.name,"Leda");
 assert.equal(req.voice.languageCode,"ms-MY");
 assert.match(req.input.text,/pukul empat setengah/);
 assert.equal(req.audioConfig.audioEncoding,"LINEAR16");
});
test("No outbound call without authorization or for a different project",async()=>{
 const fetcher=()=>assert.fail("must not call network");
 await assert.rejects(renderPilot({fetcher}),/Akses Google Cloud/);
 await assert.rejects(renderPilot({accessToken:"unused",project:"campusride",fetcher}),/mestilah StudyQuest Audio/);
});
test("Synthesis is requested once and rejects a non-WAV response",async()=>{
 const fixture=Buffer.alloc(48);fixture.write("RIFF");fixture.write("WAVE",8);
 let calls=0;
 const wav=await renderPilot({accessToken:"test",fetcher:async(url,request)=>{
  calls++;
  assert.equal(url,PILOT_URL);
  assert.equal(request.headers["x-goog-user-project"],PILOT_PROJECT);
  return new Response(JSON.stringify({audioContent:fixture.toString("base64")}));
 }});
 assert.equal(calls,1);
 assert.deepEqual(wav,fixture);
 await assert.rejects(renderPilot({accessToken:"test",fetcher:async()=>new Response(JSON.stringify({audioContent:"AAAA"}))}),/tidak sah/);
});
