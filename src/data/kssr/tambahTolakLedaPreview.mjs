// Recorded with a fictional QA name. Do not add audio for real pupils here:
// the Base44 beta media API returns a public, non-expiring URL.
const profiles={
  nisa:{
    opening:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/5ec6805cab2e1525da0c92ab44d8fbe3_speech_8408c9cb.audio",
    closing:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/108fc0ee4d2bf7dcda27455b3ed22b0e_speech_fa641874.audio",
  },
};
export function tolakLagiLedaSample(topic,nickname,phase) {
  if(topic!=="tolak-lagi"||!["opening","closing"].includes(phase))return null;
  const name=typeof nickname==="string"?nickname.trim().toLocaleLowerCase("ms-MY"):"";
  return name==="nisa"?profiles.nisa[phase]:null;
}
