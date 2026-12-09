const emojiOnly=/^\p{Extended_Pictographic}(?:[\uFE0F\p{Emoji_Modifier}]|\u200D\p{Extended_Pictographic})*$/u;

// Use the active lesson identity, never an admin, parent, or an arbitrary cached user.
export function missionRecapProfile({user,isChildMode=false,child=null,disabled=false}={}){
  if(disabled||!user?.id||user.is_admin||user.role==="admin")return null;
  const role=user.app_role||user.role;
  if(role==="student")return user;
  if(role==="parent"&&isChildMode&&child?.id)return child;
  return null;
}

export function missionRecapAvatar(profile,resolvePreset){
  if(!profile)return null;
  const choices=[profile.profile_picture_url,profile.selected_avatar,profile.avatar_emoji,
    Object.hasOwn(profile,"selectedAvatar")?profile.selectedAvatar:profile.avatar];
  for(const choice of choices){
    if(typeof choice!=="string"||!choice||choice.length>32)continue;
    if(choice.startsWith("css-avatar:")){
      const preset=resolvePreset(choice);
      if(preset)return {emoji:preset.emoji,bg:preset.bg};
    } else if(emojiOnly.test(choice))return {emoji:choice,bg:""};
  }
  return null;
}
