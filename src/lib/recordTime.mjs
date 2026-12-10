// Base44 stores UTC. Some serialized rows omit the zone; treat only ISO-shaped
// database timestamps without a suffix as UTC, not as the device's local time.
const naive=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/;
const formatRelative=new Intl.RelativeTimeFormat("ms-MY",{numeric:"always"});
const formatMYT=new Intl.DateTimeFormat("ms-MY",{timeZone:"Asia/Kuala_Lumpur",day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"});
export function base44RecordTime(value){
 if(typeof value!=="string")return null;
 const input=value.trim().replace(/^(\d{4}-\d{2}-\d{2}) /,"$1T");
 if(!input)return null;
 const time=Date.parse(naive.test(input)?input+"Z":input);
 return Number.isFinite(time)?time:null;
}
export function recordTimeLabel(value,now=Date.now()){
 const time=base44RecordTime(value);
 if(time===null)return "Masa tidak direkodkan";
 const seconds=Math.max(0,(now-time)/1000);
 if(seconds<60)return "Baru sahaja";
 const unit=seconds<3600?"minute":seconds<86400?"hour":"day";
 const secondsPerUnit={minute:60,hour:3600,day:86400}[unit];
 return formatRelative.format(-Math.floor(seconds/secondsPerUnit),unit);
}
export function malaysiaRecordDateTime(value){
 const time=base44RecordTime(value);
 return time===null?undefined:formatMYT.format(time)+" MYT";
}
