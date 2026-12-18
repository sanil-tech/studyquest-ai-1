// The box geometry stores bottom ring, top ring, then vertical edges.
export const edgeGroupOffsets = Object.freeze({atas:4,bawah:0,tegak:8});
export const edgeGroupOrder = Object.freeze(["atas","bawah","tegak"]);
export function edgeCountStep(count) {
 const total = Number.isInteger(count) ? Math.min(12, Math.max(0,count)) : 0;
 const group = Math.floor(Math.max(0,total-1)/4);
 return {total,group:edgeGroupOrder[group],shown:total-group*4};
}
export function visibleEdgeIndices(group,shown) {
 if(!Object.hasOwn(edgeGroupOffsets,group)||!Number.isInteger(shown))return [];
 return Array.from({length:Math.max(0,Math.min(4,shown))},(_,i)=>edgeGroupOffsets[group]+i);
}
export function modelEdgeLength(a,b) {
 return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
}
