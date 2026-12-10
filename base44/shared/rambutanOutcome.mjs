const aina=8;
const adam=5;
const columns=Object.freeze([308,448,588,728,868,1008,1148,1288].map((x,i)=>Object.freeze({x,angle:[-13,11,-6,8,-10,5,-9,14][i]})));
export const RAMBUTAN_TABLE=Object.freeze({
 aina, adam, columns,
 pairs:Object.freeze(columns.slice(0,adam)),
 remaining:Object.freeze(columns.slice(adam,aina))
});