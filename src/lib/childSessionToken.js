// Direct pupil sessions stay in memory. A parent-verified child session can
// resume after reloading the same tab, only for the same authenticated parent
// and selected child. The server checks the signature and expiry on use.
const parentKey="studyquest_parent_child_session_v1";
let activeChildSessionToken=null;

function portalTokenMatches(token,parentId,childId,now){
 if(!parentId||!childId||typeof token!=="string"||token.length>1024)return false;
 const parts=token.split(".");
 if(parts.length!==2||!parts[1])return false;
 try {
  const claims=JSON.parse(atob(parts[0].replace(/-/g,"+").replace(/_/g,"/")));
  return claims.role==="student"&&claims.sub===childId&&claims.guardian_sub===parentId&&
   Number.isFinite(claims.exp)&&claims.exp>now;
 } catch { return false; }
}

export function clearStoredParentChildSession(){
 try { globalThis.sessionStorage?.removeItem(parentKey); } catch {}
}

export function setChildSessionToken(token){
 clearStoredParentChildSession();
 activeChildSessionToken=typeof token==="string"&&token.length?token:null;
}

export function setParentChildSessionToken(token,parentId,childId){
 setChildSessionToken(token);
 if(!portalTokenMatches(token,parentId,childId,Date.now()))return;
 try { globalThis.sessionStorage?.setItem(parentKey,token); } catch {}
}

// Call only after auth.me verified the parent and child mode is active.
export function restoreParentChildSession(parentId,childId){
 let token;
 try { token=globalThis.sessionStorage?.getItem(parentKey); } catch {}
 if(!token)return false;
 if(!portalTokenMatches(token,parentId,childId,Date.now())){
  clearChildSessionToken();
  return false;
 }
 activeChildSessionToken=token;
 return true;
}

export function getChildSessionToken(){ return activeChildSessionToken; }

export function clearChildSessionToken(){
 activeChildSessionToken=null;
 clearStoredParentChildSession();
}
