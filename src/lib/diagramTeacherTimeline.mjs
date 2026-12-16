// Independent of audio speed, rendering or timers; marks are positions on the decoded clip.
// Call with an explicitly bound clip and an ordered list of non-negative marks. A later
// mark can clear the pointer while keeping earlier captions/counts available.
export function diagramTeacherBeat(marks,audioSeconds,initial){
 if(!Number.isFinite(audioSeconds)||audioSeconds<0)return initial;
 for(let i=marks.length-1;i>=0;i--)if(audioSeconds>=marks[i][0])return marks[i][1];
 return initial;
}
