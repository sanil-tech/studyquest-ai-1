import React from "react";
import {createRoot} from "react-dom/client";
import {MemoryRouter} from "react-router-dom";
import "./src/index.css";
import LearningEngineShell from "./src/components/engine/LearningEngineShell";
import {IKATAN_NOMBOR_CLIENT_SPEC, IKATAN_RECORDED_CLIPS} from "./src/data/engine/ikatanNomborKp2027Spec.mjs";
createRoot(document.getElementById("root")).render(<MemoryRouter><LearningEngineShell spec={IKATAN_NOMBOR_CLIENT_SPEC} recorded={IKATAN_RECORDED_CLIPS} mode="preview" allowMissingClips={false}/></MemoryRouter>);
