export const ADVENTURE_PAGE_SIZE=3;
export function trailDefault(stops){
 if(stops.length===0)return null;
 const ordered=[...stops].sort((a,b)=>a.stop-b.stop);
 return ordered.find(s=>s.status==="in_progress")||
   ordered.find(s=>s.status!=="completed")||ordered[0];
}
export function trailWindow(groups,stops,selection){
 const fallback=trailDefault(stops);
 const usable=groups.map(group=>({...group,stops:stops.filter(s=>s.stop>=group.min&&s.stop<=group.max).sort((a,b)=>a.stop-b.stop)})).filter(g=>g.stops.length);
 const active=usable.find(g=>g.min===selection?.min)||usable.find(g=>g.stops.some(s=>s.stop===fallback?.stop))||usable[0];
 if(!active)return {groups:usable,active:null,cards:[],page:0,last:0,recommended:fallback};
 const last=Math.max(0,Math.ceil(active.stops.length/ADVENTURE_PAGE_SIZE)-1);
 const i=active.stops.findIndex(s=>s.stop===fallback?.stop);
 const guess=i<0?0:Math.floor(i/ADVENTURE_PAGE_SIZE);
 const page=selection?.min===active.min?Math.max(0,Math.min(last,selection.page)):guess;
 return {groups:usable,active, cards:active.stops.slice(ADVENTURE_PAGE_SIZE*page,ADVENTURE_PAGE_SIZE*(page+1)),page,last,recommended:fallback};
}

