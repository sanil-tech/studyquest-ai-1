import React from "react";
import NumberBoardTrack from "./NumberBoardTrack";

export default function NumberNeighborsRecall({ revealed }) {
  return <NumberBoardTrack values={[revealed ? 29 : null, 30]}
    caption={revealed ? "Laluan lengkap" : "Cari nombor sebelum 30"}
    focus={1} active={revealed ? undefined : 0} resolved={revealed ? 0 : undefined}/>;
}
