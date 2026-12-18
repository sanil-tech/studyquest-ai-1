// Offline proof only. No production SDK, credentials, network, wallet or learner mutations.
import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
const validId=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);

function createStore(path) {
 const db=new DatabaseSync(path);
 db.exec("PRAGMA busy_timeout=5000");
 return db;
}
export function openLab(journalPath,progressPath){
 const claims=createStore(journalPath), progress=createStore(progressPath);
 claims.exec("CREATE TABLE IF NOT EXISTS claim (scope TEXT PRIMARY KEY, state TEXT NOT NULL CHECK(state IN ('intent','ready','review')), version TEXT NOT NULL, record_id TEXT)");
 // Intentionally no natural-key unique constraint on the simulated application store:
 // the durable journal, not the progress store, is what limits writes.
 progress.exec("CREATE TABLE IF NOT EXISTS progress (id TEXT PRIMARY KEY, app TEXT, env TEXT, pupil TEXT, lesson TEXT, version TEXT, kind TEXT NOT NULL, reward_state TEXT)");
 return {
  claims,progress,close(){claims.close();progress.close();}
 };
}
const identity=s=>[s.app,s.env,s.pupil,s.lesson,s.version,s.kind];
export const scopeKey=s=>JSON.stringify([s.app,s.env,s.pupil,s.lesson,s.kind]);
export const fetchRows=(db,s)=>db.prepare("SELECT * FROM progress WHERE app=? AND env=? AND pupil=? AND lesson=?").all(s.app,s.env,s.pupil,s.lesson);
export const readyFor=(rows,s)=>rows.length===1&&rows[0].version===s.version&&rows[0].kind===s.kind&&rows[0].reward_state!=="needs_review";
const review=()=>({state:"needs_review"});

export async function prepareOffline({claims,progress},s,{stage="published",enabled=true,active=true,year=1,fault=null,beforeClaim}={}){
 if(s?.app!=="qa-studyquest"||s?.env!=="test"||s?.kind!=="verified-progress"||
  ![s.pupil,s.lesson,s.version].every(validId)||stage!=="published"||!enabled||active!==true||year!==1)
  return {state:"denied"};
 const key=scopeKey(s);
 const getClaim=()=>claims.prepare("SELECT state,version,record_id FROM claim WHERE scope=?").get(key);
 const scopeRows=()=>fetchRows(progress,s);
 const reconcile=()=>{
  const rows=scopeRows(),claim=getClaim();
  if(claim&&claim.version!==s.version)return review();
  if(readyFor(rows,s)&&(!claim?.record_id||claim.record_id===rows[0].id)){
   if(claim)claims.prepare("UPDATE claim SET state='ready', record_id=? WHERE scope=?").run(rows[0].id,key);
   return {state:"ready",recordId:rows[0].id};
  }
  if(rows.length||claim){
   if(claim)claims.prepare("UPDATE claim SET state='review' WHERE scope=?").run(key);
   return review();
  }
  return null;
 };
 const known=reconcile();
 if(known)return known;
 await beforeClaim?.();
 if(fault==="crash-before-claim")process.exit(84);
 const won=claims.prepare("INSERT OR IGNORE INTO claim(scope,state,version) VALUES(?, 'intent',?)").run(key,s.version).changes===1;
 if(!won)return reconcile()??review();
 if(fault==="crash-after-claim")process.exit(85);
 // Sole write. No automatic second create after an uncertain result.
 if(fault==="absent-after-timeout")return review();
 const id=randomUUID();
 progress.prepare("INSERT INTO progress (id,app,env,pupil,lesson,version,kind,reward_state) VALUES(?,?,?,?,?,?,?,NULL)").run(id,...identity(s));
 if(fault==="crash-after-create")process.exit(86);
 return reconcile()??review();
}
