// src/components/engine/EngineWidgetRegistry.jsx
// Pluggable deterministic domain widget registry with explicit customWidgetId escape hatch.
import React, { useId } from "react";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import NumberBoardTrack from "@/components/lesson/NumberBoardTrack";
import { Board } from "@/components/lesson/KenaliHundredJourney";
import { trayTransition } from "@/lib/kp2027SusunanVisual.mjs";
import seedImage from "@/assets/images/kp2027-pumpkin-seed-real.webp";

export function DeterministicNumberLine({
  values = [],
  focus = -1,
  step = 1,
  revealed = true,
  progress = 0,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const markerId = `engine-su-arrow-${uid}`;
  if (!values.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const at = (n) => 20 + ((n - min) * 260) / Math.max(1, span);

  return (
    <figure className="su-line" data-line-min={min} data-line-max={max}>
      <svg
        viewBox="0 0 300 102"
        role="img"
        aria-label={`Garis nombor ${min} hingga ${max}. Nombor kecil di kiri, besar di kanan.`}
      >
        <defs>
          <marker
            id={markerId}
            markerHeight="8"
            markerWidth="8"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3L0 6Z" fill="#12604c" />
          </marker>
        </defs>
        <line x1="20" y1="54" x2="280" y2="54" stroke="#164c3d" strokeWidth="2" />
        {Array.from({ length: span + 1 }, (_, i) => min + i).map((n) => (
          <g key={n}>
            <line
              x1={at(n)}
              x2={at(n)}
              y1={values.includes(n) ? 46 : 51}
              y2="62"
              stroke="#164c3d"
            />
            {values.includes(n) && (
              <text x={at(n)} y="82" textAnchor="middle" fontSize="13" fontWeight="700">
                {n}
              </text>
            )}
          </g>
        ))}
        {values.slice(1).map((n, i) =>
          revealed || i + 1 < progress ? (
            <path
              data-su-jump={i + 1}
              key={n}
              d={`M${at(values[i])} 45 Q${(at(values[i]) + at(n)) / 2} 4 ${at(n)} 45`}
              fill="none"
              stroke={focus === i + 1 ? "#12604c" : "#879e92"}
              strokeWidth="2.5"
              markerEnd={`url(#${markerId})`}
            />
          ) : null
        )}
        {focus >= 0 && values[focus] !== undefined && (
          <circle
            data-line-focus={values[focus]}
            cx={at(values[focus])}
            cy="54"
            r="7"
            fill="#f6b83b"
            stroke="#164c3d"
            strokeWidth="2"
          />
        )}
      </svg>
      <figcaption>
        {step === 10 ? "Setiap lompatan 10 unit." : "Setiap lompatan 1 unit."}{" "}
        {values[0] < values[values.length - 1] ? "Ke kanan: menaik." : "Ke kiri: menurun."}
      </figcaption>
    </figure>
  );
}

export function SeedModelStatic({ value }) {
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return (
    <div className="su-seed-model" style={{ "--su-seed": `url(${seedImage})` }}>
      <Board trays={tens} loose={ones} />
      <p className="font-bold text-center">
        {tens} puluh · {ones} sa
      </p>
    </div>
  );
}

export function SeedTraysTransfer({ values = [], progress = 0, showAll = false }) {
  if (!values.length) return null;
  const m = trayTransition(values, progress, showAll);
  const maxTrays = Math.max(...values.map((n) => Math.floor(n / 10)));

  return (
    <figure
      aria-label={`${m.count} dulang penuh dan ${m.sa} benih di luar`}
      className="su-seed-model"
      style={{ "--su-seed": `url(${seedImage})` }}
      data-tray-total={m.count}
      data-sa={m.sa}
    >
      <p className="font-bold">Dulang penuh (10 benih setiap dulang)</p>
      <div className="su-trays">
        {Array.from({ length: maxTrays }, (_, i) => {
          const status =
            i < m.count
              ? m.change === 1 && i === m.count - 1
                ? "added"
                : "present"
              : m.change === -1 && i === m.before - 1
                ? "removed"
                : "empty";
          return (
            <div
              className="su-tray-slot"
              key={i}
              data-tray-state={status}
              aria-hidden={status === "empty" || status === "removed"}
            >
              <div className="su-tray-inner">
                {Array.from({ length: 10 }, (_, j) => (
                  <i key={j} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="font-bold">Benih di luar dulang (sa)</p>
      <div className="su-loose">
        {Array.from({ length: m.sa }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <figcaption className="font-bold text-center">
        {m.count} puluh · {m.sa} sa
        {m.change === 1 ? " · tambah 1 dulang" : m.change === -1 ? " · kurang 1 dulang" : ""}
      </figcaption>
    </figure>
  );
}

export function StorySceneFocus({ src, alt, trackValues = null, trackCaption = "", active = -1 }) {
  return (
    <>
      <MissionStoryFrame
        className="relative"
        src={src}
        width={1200}
        height={800}
        alt={alt}
        overlay={
          active >= 0 ? (
            <span aria-hidden="true" className="su-story-outline" data-story-focus={active} />
          ) : null
        }
      />
      {Array.isArray(trackValues) && (
        <NumberBoardTrack values={trackValues} active={active} caption={trackCaption} />
      )}
    </>
  );
}

const BUILTIN_WIDGETS = {
  number_board_track: NumberBoardTrack,
  number_line: DeterministicNumberLine,
  seed_trays_10: SeedTraysTransfer,
  seed_model_static: SeedModelStatic,
  story_scene_focus: StorySceneFocus,
};

export function EngineWidget({ type, props = {}, customWidgets = {} }) {
  const Component = customWidgets[type] || BUILTIN_WIDGETS[type];
  if (!Component) return null;
  return <Component {...props} />;
}
