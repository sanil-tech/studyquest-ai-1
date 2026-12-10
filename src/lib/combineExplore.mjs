const sides = {left: 0, right: 1};
export function startCombineCount(target, showMove = false) {
  return {
    pair: showMove ? [target[0] - 1, target[1] + 1] : [...target],
    marks: [[], []],
    waitingForMove: showMove,
    moved: false,
    revealed: false,
    audioSlot: showMove ? "teroka-alih-arahan" : target[0]===0 ? "teroka-kosong-arahan" : "teroka-kira-arahan",
  };
}
export function isCombineCounted(state, side) {
  return state.marks[side].length === state.pair[side];
}
export function combineCanReveal(state) {
  return !state.waitingForMove && isCombineCounted(state, 0) && isCombineCounted(state, 1);
}
export function combineExploreReducer(state, action) {
  if (action.type === "move") {
    if (!state.waitingForMove || !state.pair[1]) return state;
    return {...state,pair:[state.pair[0]+1,state.pair[1]-1],waitingForMove:false,moved:true,audioSlot:"teroka-alih-siap"};
  }
  if (action.type === "reveal") {
    return combineCanReveal(state) && !state.revealed ? {...state,revealed:true,audioSlot:"teroka-jumlah-"+state.pair.join("-")} : state;
  }
  if (action.type !== "mark" || state.waitingForMove || state.revealed) return state;
  const side = sides[action.side];
  const id = action.id;
  if (![0,1].includes(side) || (side === 1 && !isCombineCounted(state,0)) ||
      !Number.isInteger(id) || id < 0 || id >= state.pair[side] || state.marks[side].includes(id)) return state;
  const marks = state.marks.map((ids,index) => index === side ? [...ids,id] : ids);
  return {...state,marks,audioSlot:"teroka-sebut-"+marks[side].length};
}
