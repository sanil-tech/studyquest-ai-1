// Reusable assertions for a Playwright FrameLocator/Page (or Studio browser runner).
// Uses computed, transformed rectangles. SVG attributes alone miss CSS animations.
export async function assertPlacedWeights(frame,count,{pan="kanan",tolerancePx=10}={}){
 const node=frame.locator('[data-piring="'+pan+'"]');
 const facts=await node.evaluate(p=>{
   const rim=p.querySelector(":scope > g > path").getBoundingClientRect();
   return {motion:p.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches,
    cubes:[...p.querySelectorAll("[data-weight-unit]")].map(e=>{
      const rect=e.getBoundingClientRect();
      return {x:rect.left-rim.left,y:rect.bottom-rim.top,inside:rect.left>=rim.left&&rect.right<=rim.right};
    })};
 });
 if(facts.cubes.length!==count||facts.cubes.some(c=>!c.inside||Math.abs(c.y)>tolerancePx)||
   new Set(facts.cubes.map(c=>Math.round(c.x))).size!==count)throw Error("Kiub tidak berada pada piring: "+JSON.stringify(facts));
 return facts;
}
export async function assertStudioWidth(frame,expected){
 const observed=await frame.locator("#lesson").evaluate(e=>({
  width:e.ownerDocument.defaultView.innerWidth,scroll:e.ownerDocument.documentElement.scrollWidth
 }));
 if(observed.width!==expected||observed.scroll>expected)throw Error("Saiz/limpahan: "+JSON.stringify(observed));
 return observed;
}
