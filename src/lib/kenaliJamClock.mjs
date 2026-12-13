export const CLOCK_NUMBERS=[12,1,2,3,4,5,6,7,8,9,10,11];
const edges=[[100,23],[177,100],[100,177],[23,100],[100,23]];
export const CLOCK_QUARTERS=[0,1,2,3].map(i=>"M 100 100 L "+edges[i].join(" ")+" A 77 77 0 0 1 "+edges[i+1].join(" ")+" Z");
export function clockMovement(quarters){
 if(!Number.isInteger(quarters)||quarters<0||quarters>4)throw RangeError("Bilangan bahagian tidak sah");
 return {angle:90*quarters,sections:CLOCK_QUARTERS.slice(0,quarters)};
}
export function clockTaskResult(task,value){
 return task.hand?value===task.hand:value===(task.minute??task.quarters);
}

// Snap a touch on the clock face to one of the four quarter stops.
// The centre is ignored so that grabbing near the axle doesn't jump.
export function clockQuarterAt(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<.14)return null;
 return (Math.round(Math.atan2(dx,-dy)/(Math.PI/2))+4)%4;
}
