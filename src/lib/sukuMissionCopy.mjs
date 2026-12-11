export function cleanMissionNickname(value) {
  return typeof value==="string"?Array.from(value.replace(/[\p{Cc}\p{Cf}]/gu,"").trim().replace(/\s+/g," ")).slice(0,32).join(""):"";
}

export function missionNicknameForUser(user,preview=false) {
  if(preview||!user?.id||user.is_admin||(user.app_role||user.role)!=="student")return "";
  return cleanMissionNickname(user.nickname);
}

export function sukuGreeting(nickname) {
  const name=cleanMissionNickname(nickname);
  return name?"Hai, "+name+"! Apa khabar?":"Hai! Apa khabar?";
}

export function sukuCompliment(nickname) {
  const name=cleanMissionNickname(nickname);
  return name?"Syabas, "+name+"!":"Syabas!";
}

/** Avoid a repeated greeting when a saved script already starts with a salutation. */
export function missionInvitation(text) {
  return typeof text==="string"?text.replace(/^\s*(?:Hai|Hello)(?:,\s*[^.!?]{1,50})?[.!?]\s*/iu,""):text;
}

/** Only 14 learning missions; the optional PBD is not a lesson. */
export const NUMBER_MISSION_ACHIEVEMENT=Object.freeze({
  zero:"Kamu nampak bakul Adam kosong dan pilih angka 0.",
  ten:"Kamu bantu Aina dan Adam membilang guli.",
  write:"Kamu bantu Suku siapkan papan tanda angka 6 dan perkataan enam.",
  twenty:"Kamu bantu Suku membilang guli selepas sepuluh.",
  writeTwenty:"Kamu bantu Suku siapkan label angka dan perkataan untuk bekas guli.",
  hundred:"Kamu bantu Suku membilang benih dalam dulang dan benih longgar.",
  place:"Kamu bantu Suku bezakan tempat puluh daripada tempat sa.",
  more:"Kamu bandingkan dua bakul dengan memadankan benih satu dengan satu.",
  order:"Kamu bantu Suku letak papan nombor 30 di tempat yang betul.",
  pattern:"Kamu bantu lengkapkan pola dengan nombor 28.",
  estimate:"Kamu cuba anggar bilangan penutup dan semak dengan membilang.",
  round:"Kamu bantu Haris pilih stesen 30 yang lebih dekat dengan 27.",
  combine:"Kamu cuba cara berlainan untuk menyusun enam snek.",
  compare:"Kamu padankan rambutan dan jumpa tiga rambutan Aina tanpa pasangan.",
});

export function sukuMissionChallenge(challenge,nickname){
  const name=cleanMissionNickname(nickname);
  if(!name||!challenge)return challenge;
  const action=challenge.match(/^(Bantu|Tunjukkan|Ceritakan)\b/u);
  return action?name+", jom "+action[0].toLowerCase()+challenge.slice(action[0].length):name+", jom buat misi ini! "+challenge;
}

export function localMalayMissionVoice(voices=[]){
  const local=voices.filter(v=>v.localService===true);
  const locale=v=>String(v.lang||"").toLowerCase().replaceAll("_","-");
  return local.find(v=>locale(v)==="ms-my")
    ?? local.find(v=>locale(v)==="ms"||locale(v).startsWith("ms-"));
}
