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

export function PartWholeBondDiagram({
  whole = null,
  partA = null,
  partB = null,
  unknown = null,
  showObjects = true,
  showTenFrame = false,
  focusTarget = null,
  transferIndicator = null,
  countingSteps = null,
  countingStepsActiveStep = null,
  countingStepsVisibleCount = 0,
  countingStepsShowAll = true,
  labelWhole = "Jumlah semua",
  labelA = "Bahagian A",
  labelB = "Bahagian B",
  caption = "",
}) {
  const displayWhole = unknown === "whole" || whole === null ? "?" : String(whole);
  const displayA = unknown === "partA" || unknown === "bothParts" || partA === null ? "?" : String(partA);
  const displayB = unknown === "partB" || unknown === "bothParts" || partB === null ? "?" : String(partB);

  const focusWhole = focusTarget === "whole";
  const focusA = focusTarget === "partA" || focusTarget === "bothParts";
  const focusB = focusTarget === "partB" || focusTarget === "bothParts";

  const countA = typeof partA === "number" && unknown !== "partA" && unknown !== "bothParts" ? partA : 0;
  const countB = typeof partB === "number" && unknown !== "partB" && unknown !== "bothParts" ? partB : 0;
  const tenFrameTotal =
    showTenFrame && unknown !== "partA" && unknown !== "partB" && unknown !== "bothParts"
      ? countA + countB
      : 0;

  return (
    <figure
      className="le-bond-wrap"
      style={{ "--le-seed-img": `url(${seedImage})` }}
      data-widget="part_whole_diagram"
      data-bond-whole={displayWhole}
      data-bond-a={displayA}
      data-bond-b={displayB}
    >
      <svg
        className="le-bond-svg"
        viewBox="0 0 280 166"
        role="img"
        aria-label={`Model ikatan nombor: ${labelWhole} ${displayWhole}, ${labelA} ${displayA}, ${labelB} ${displayB}.`}
      >
        <text x="140" y="13" textAnchor="middle" fontSize="11" fontWeight="800" fill="#115e59">
          {labelWhole}
        </text>
        <line x1="140" y1="68" x2="72" y2="114" stroke="#134e4a" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="140" y1="68" x2="208" y2="114" stroke="#134e4a" strokeWidth="3.5" strokeLinecap="round" />

        <circle
          cx="140"
          cy="44"
          r="25"
          fill={unknown === "whole" ? "#fef3c7" : "#ecfdf5"}
          stroke="#134e4a"
          strokeWidth="3"
          className="le-bond-node"
          data-engine-focus={focusWhole ? "true" : undefined}
        />
        <text x="140" y="51" textAnchor="middle" fontSize="22" fontWeight="900" fill="#134e4a">
          {displayWhole}
        </text>

        <circle
          cx="72"
          cy="126"
          r="24"
          fill={unknown === "partA" || unknown === "bothParts" ? "#fef3c7" : "#fffbeb"}
          stroke="#d97706"
          strokeWidth="3"
          className="le-bond-node"
          data-engine-focus={focusA ? "true" : undefined}
        />
        <text x="72" y="133" textAnchor="middle" fontSize="21" fontWeight="900" fill="#92400e">
          {displayA}
        </text>
        <text x="72" y="162" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400e">
          {labelA}
        </text>

        <circle
          cx="208"
          cy="126"
          r="24"
          fill={unknown === "partB" || unknown === "bothParts" ? "#fef3c7" : "#f0fdfa"}
          stroke="#0f766e"
          strokeWidth="3"
          className="le-bond-node"
          data-engine-focus={focusB ? "true" : undefined}
        />
        <text x="208" y="133" textAnchor="middle" fontSize="21" fontWeight="900" fill="#115e59">
          {displayB}
        </text>
        <text x="208" y="162" textAnchor="middle" fontSize="11" fontWeight="800" fill="#115e59">
          {labelB}
        </text>
      </svg>

      {transferIndicator && (
        <div className="le-transfer-pill" data-transfer-indicator="true" role="status">
          <span className="le-transfer-seed" aria-hidden="true" />
          <span>{transferIndicator.text}</span>
        </div>
      )}

      {countingSteps && (
        <div
          className="le-count-strip"
          data-counting-steps={countingSteps.steps.length}
          data-active-step={countingStepsActiveStep ?? undefined}
          aria-label={`Membilang terus dari titik mula ${countingSteps.from}: ${countingSteps.steps
            .map((num, idx) => `${num} langkah ${idx + 1}`)
            .join(", ")}`}
        >
          <p className="le-count-caption">
            {countingSteps.from} ialah titik mula (tidak dikira sebagai langkah 1) · bilang satu demi satu hingga{" "}
            {countingSteps.steps[countingSteps.steps.length - 1]}
          </p>
          <div className="le-count-track">
            <div
              className="le-count-node"
              data-origin="true"
              data-step-key="start"
              data-step-active={countingStepsActiveStep === "start" ? "true" : undefined}
            >
              <span className="le-count-tag">Mula</span>
              <span className="le-count-num">{countingSteps.from}</span>
              <span className="le-count-sub">titik mula</span>
            </div>
            {countingSteps.steps.map((num, idx) => {
              const stepNo = idx + 1;
              const isActive = String(countingStepsActiveStep) === String(stepNo);
              const isVisible = countingStepsShowAll || stepNo <= countingStepsVisibleCount;
              const isDone = countingStepsShowAll || stepNo < countingStepsVisibleCount;
              return (
                <div
                  key={num}
                  className="le-count-hop-item"
                  data-step-visible={isVisible ? "true" : "pending"}
                >
                  <span className="le-count-arrow" aria-hidden="true">
                    →
                  </span>
                  <div
                    className="le-count-node"
                    data-count-step={stepNo}
                    data-step-key={String(stepNo)}
                    data-step-active={isActive ? "true" : undefined}
                    data-step-done={isDone && !isActive ? "true" : undefined}
                  >
                    <span className="le-count-tag">Langkah {stepNo}</span>
                    <span className="le-count-num">{num}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showObjects && unknown === "bothParts" && typeof whole === "number" && (
        <div className="le-supply-pool" data-supply-total={whole}>
          <div className="le-container-head">
            <span>Bekalan benih untuk diagih</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-950">{whole} benih</span>
          </div>
          <div className="le-seed-grid" aria-label={`Bekalan ${whole} biji benih`}>
            {Array.from({ length: whole }, (_, i) => (
              <span key={i} className="le-seed-dot" aria-hidden="true" />
            ))}
          </div>
        </div>
      )}

      {showObjects && (
        <div className="le-containers">
          <div className="le-container" data-side="a" data-engine-focus={focusA ? "true" : undefined}>
            <div className="le-container-head">
              <span>{labelA}</span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-950">{displayA}</span>
            </div>
            <div className="le-seed-grid" aria-label={`${labelA}: ${displayA} benih`}>
              {unknown === "partA" || unknown === "bothParts" ? (
                <span className="text-sm font-bold text-amber-900">
                  {unknown === "bothParts" ? "Menunggu agihan (?)" : "Cari bahagian ini (?)"}
                </span>
              ) : countA === 0 ? (
                <span className="text-sm font-bold text-amber-900">Kosong · 0</span>
              ) : (
                Array.from({ length: countA }, (_, i) => (
                  <span key={i} className="le-seed-dot" aria-hidden="true" />
                ))
              )}
            </div>
          </div>

          <div className="le-container" data-side="b" data-engine-focus={focusB ? "true" : undefined}>
            <div className="le-container-head">
              <span>{labelB}</span>
              <span className="rounded-full bg-teal-100 px-2 py-0.5 text-teal-950">{displayB}</span>
            </div>
            <div className="le-seed-grid" aria-label={`${labelB}: ${displayB} benih`}>
              {unknown === "partB" || unknown === "bothParts" ? (
                <span className="text-sm font-bold text-teal-900">
                  {unknown === "bothParts" ? "Menunggu agihan (?)" : "Cari bahagian ini (?)"}
                </span>
              ) : countB === 0 ? (
                <span className="text-sm font-bold text-teal-900">Kosong · 0</span>
              ) : (
                Array.from({ length: countB }, (_, i) => (
                  <span key={i} className="le-seed-dot" aria-hidden="true" />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showTenFrame && tenFrameTotal > 0 && (
        <div
          className="space-y-1.5"
          data-tenframe-total={unknown === "whole" ? undefined : tenFrameTotal}
        >
          <p className="text-center text-xs font-bold text-teal-900">
            Rangka sepuluh — perwakilan yang sama bagi benih di atas
            {unknown === "whole"
              ? ""
              : tenFrameTotal > 10
                ? ` (10 dan ${tenFrameTotal - 10} lagi)`
                : " (hingga 10)"}
          </p>
          <div className="le-tenframe-legend">
            <span>
              <i className="le-legend-swatch" style={{ background: "#fef3c7", border: "1.5px solid #d97706" }} />
              {labelA} ({countA})
            </span>
            <span>
              <i className="le-legend-swatch" style={{ background: "#ccfbf1", border: "1.5px solid #0f766e" }} />
              {labelB} ({countB})
            </span>
          </div>
          <div
            className="le-tenframe"
            role="img"
            aria-label={
              unknown === "whole"
                ? "Rangka sepuluh pertama untuk membantu membilang benih"
                : `Rangka sepuluh pertama untuk ${Math.min(10, tenFrameTotal)} daripada ${tenFrameTotal} benih`
            }
          >
            {Array.from({ length: 10 }, (_, idx) => {
              const part = idx < countA ? "a" : idx < countA + countB ? "b" : null;
              return (
                <div key={idx} className="le-tenframe-cell" data-part={part || undefined}>
                  {part && <span className="le-seed-dot" aria-hidden="true" />}
                </div>
              );
            })}
          </div>
          {tenFrameTotal > 10 && (
            <div
              className="le-tenframe"
              role="img"
              aria-label={
                unknown === "whole"
                  ? "Rangka sepuluh kedua untuk baki benih"
                  : `Rangka sepuluh kedua untuk baki ${tenFrameTotal - 10} benih`
              }
            >
              {Array.from({ length: 10 }, (_, idx) => {
                const overall = 10 + idx;
                const part = overall < countA ? "a" : overall < countA + countB ? "b" : null;
                return (
                  <div key={idx} className="le-tenframe-cell" data-part={part || undefined}>
                    {part && <span className="le-seed-dot" aria-hidden="true" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {caption && <figcaption className="text-center text-sm font-bold text-teal-950">{caption}</figcaption>}
    </figure>
  );
}

const BUILTIN_WIDGETS = {
  number_board_track: NumberBoardTrack,
  number_line: DeterministicNumberLine,
  seed_trays_10: SeedTraysTransfer,
  seed_model_static: SeedModelStatic,
  story_scene_focus: StorySceneFocus,
  part_whole_diagram: PartWholeBondDiagram,
};

export function EngineWidget({ type, props = {}, customWidgets = {} }) {
  const Component = customWidgets[type] || BUILTIN_WIDGETS[type];
  if (!Component) return null;
  return <Component {...props} />;
}
