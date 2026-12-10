import React, {useId} from "react";
import "./numberBoardTrack.css";

export default function NumberBoardTrack({
  values, caption, tone = "green", active, focus, resolved, labels, concealed = [],
}) {
  const captionId = useId();
  return (
    <figure className="sq-board-track" data-tone={tone} aria-labelledby={captionId}>
      <figcaption className="sq-board-caption" id={captionId}>{caption}</figcaption>
      <ol className="sq-board-row" aria-label="Susunan papan nombor">
        {values.map((value, index) => {
          const hidden = concealed.includes(index);
          const state = index === resolved ? "resolved" : index === active ? "active"
            : index === focus ? "reference" : value == null ? "empty" : "number";
          return (
            <li key={index} className="sq-board-slot" data-hidden={hidden || undefined} aria-hidden={hidden || undefined}>
              <div className="sq-board-plank" data-state={state}>
                <span>{hidden ? null : value == null ? <><span aria-hidden="true">?</span><span className="sq-board-sr">Tempat kosong</span></> : value}</span>
                {state === "resolved" && <svg aria-hidden="true" focusable="false" className="sq-board-check" viewBox="0 0 16 16">
                  <path d="m4 8 2.4 2.4L12 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>}
              </div>
              <div className="sq-board-post" aria-hidden="true" />
              {labels?.[index] && <span className="sq-board-label">{labels[index]}</span>}
              {index < values.length - 1 && !concealed.includes(index + 1) && (
                <svg aria-hidden="true" focusable="false" className="sq-board-arrow" viewBox="0 0 24 24">
                  <path d="M3 12h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
