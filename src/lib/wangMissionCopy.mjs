import {cleanMissionNickname,missionNicknameForUser,sukuGreeting,sukuCompliment} from "./sukuMissionCopy.mjs";

export function resolveWangNickname({user,studentId,studentProfile,child}){
 if(!studentId||!user?.id)return "";
 if(user.app_role==="parent"){
  if(child?.id!==studentId)return "";
  // ViewMode's selected child uses "name", not "nickname".
  return cleanMissionNickname(studentProfile?.id===studentId&&studentProfile.nickname)
   ||cleanMissionNickname(child.nickname)||cleanMissionNickname(child.name);
 }
 if(user.app_role!=="student"||user.id!==studentId)return "";
 return missionNicknameForUser(studentProfile?.id===studentId?studentProfile:user)||missionNicknameForUser(user);
}

export function wangSceneCopy(lesson,nickname,ending){
 const name=cleanMissionNickname(nickname);
 let challenge=lesson.challenge;
 if(name&&challenge){
  if(/^Jom /u.test(challenge))challenge=name+", jom "+challenge.slice(4);
  else if(/^(Bantu|Kira)\b/u.test(challenge))challenge=name+", jom "+challenge[0].toLowerCase()+challenge.slice(1);
  else challenge=name+", "+challenge[0].toLowerCase()+challenge.slice(1);
 }
 return ending?{title:sukuCompliment(name),story:lesson.result,focus:lesson.skill}
  :{title:sukuGreeting(name),story:lesson.story,focus:challenge};
}
