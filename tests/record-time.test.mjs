import test from "node:test";
import assert from "node:assert/strict";
import {base44RecordTime,recordTimeLabel,malaysiaRecordDateTime} from "../src/lib/recordTime.mjs";
const naive="2026-12-10T07:46:37.192000",now=Date.parse("2026-12-10T07:46:52Z");
test("Base44 UTC tanpa zon tidak tertolak lapan jam di Malaysia",()=>{
 assert.equal(base44RecordTime(naive),Date.parse("2026-12-10T07:46:37.192Z"));
 assert.equal(recordTimeLabel(naive,now),"Baru sahaja");
 assert.equal(malaysiaRecordDateTime(naive),malaysiaRecordDateTime("2026-12-10T15:46:37.192+08:00"));
});
test("masa lama dan zon nyata dipelihara; rekod kosong bukan masa baharu",()=>{
 assert.equal(recordTimeLabel("2026-12-10T07:10:00Z",now),"36 minit yang lalu");
 assert.equal(recordTimeLabel("2026-12-09T23:46:00Z",now),"8 jam yang lalu");
 assert.equal(recordTimeLabel(null,now),"Masa tidak direkodkan");
});
