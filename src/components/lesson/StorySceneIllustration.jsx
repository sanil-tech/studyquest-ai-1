// src/components/lesson/StorySceneIllustration.jsx
// Ilustrasi Babak Cerita Dinamik (SVG Storybook Scene) yang melukis latar, watak (Cikgu/Murid),
// bekas/bakul, serta bilangan dan warna objek sebenar mengikut teks Kisah Permulaan (STORY_HOOK).

import React from "react";
import { analyzeStoryScene } from "@/utils/storyBannerResolver";

function SceneObjectIcon({ type, x, y, r = 9, colorHex = "#E11D48", index = 0 }) {
  const palette = ["#E11D48", "#EAB308", "#2563EB", "#16A34A", "#9333EA", "#EA580C"];
  const fill = colorHex || palette[index % palette.length];

  if (type === "rambutan") {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <circle cx="0" cy="0" r={r + 1.5} fill="#B91C1C" opacity="0.25" />
        <circle cx="0" cy="0" r={r} fill="#E11D48" stroke="#881337" strokeWidth="1.2" />
        <path d={`M -3 -${r} L -4 -${r + 3} M 0 -${r} L 0 -${r + 3.5} M 3 -${r} L 4 -${r + 3}`} stroke="#15803D" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.25} fill="#FFE4E6" opacity="0.75" />
      </g>
    );
  }

  if (type === "apple") {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <circle cx="0" cy="1" r={r} fill={fill} stroke="#7F1D1D" strokeWidth="1.2" />
        <path d={`M 0 -${r - 1} Q 2 -${r + 4} 5 -${r + 2}`} stroke="#15803D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.22} fill="#FFFFFF" opacity="0.65" />
      </g>
    );
  }

  if (type === "karipap") {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <path
          d={`M -${r + 2} 3 A ${r + 2} ${r + 1} 0 0 1 ${r + 2} 3 Z`}
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="1.3"
        />
        <circle cx="-3" cy="-1" r="1.1" fill="#78350F" />
        <circle cx="2" cy="-2" r="1.1" fill="#78350F" />
      </g>
    );
  }

  if (type === "pencil") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(-18)`}>
        <rect x="-3" y={-r - 3} width="6" height={r * 2 + 2} rx="1.5" fill={fill} stroke="#1E293B" strokeWidth="1" />
        <polygon points={`-3,${-r - 3} 3,${-r - 3} 0,${-r - 8}`} fill="#FDE68A" stroke="#1E293B" strokeWidth="0.9" />
      </g>
    );
  }

  // Default: Guli kaca berkilat (Marble) / Bola / Gula-gula
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx="0" cy="0" r={r} fill={fill} stroke="#0F172A" strokeWidth="1.1" strokeOpacity="0.35" />
      <path
        d={`M -${r * 0.45} -${r * 0.2} Q 0 ${r * 0.45} ${r * 0.5} -${r * 0.1}`}
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeOpacity="0.45"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={-r * 0.32} cy={-r * 0.32} r={r * 0.26} fill="#FFFFFF" opacity="0.82" />
    </g>
  );
}

function AdultCharacterSVG({ x, y, character }) {
  if (!character) return null;
  const isFemale = character.gender !== "male";

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Badan / Baju Guru */}
      <path
        d="M -34 95 Q -32 42 0 42 Q 32 42 34 95 Z"
        fill={isFemale ? "#0F766E" : "#1D4ED8"}
        stroke="#0F172A"
        strokeWidth="2"
      />
      {/* Tudung / Rambut */}
      {isFemale ? (
        <path
          d="M -27 12 Q -28 -25 0 -25 Q 28 -25 27 12 Q 26 48 0 54 Q -26 48 -27 12 Z"
          fill="#F43F5E"
          stroke="#881337"
          strokeWidth="2"
        />
      ) : (
        <path
          d="M -22 -4 Q -22 -24 0 -24 Q 22 -24 22 -4 Z"
          fill="#1E293B"
        />
      )}
      {/* Wajah */}
      <circle cx="0" cy="6" r="19" fill="#FDBA74" stroke="#7C2D12" strokeWidth="1.8" />
      {/* Mata & Senyuman Mesra */}
      <circle cx="-6.5" cy="4" r="2.3" fill="#1E293B" />
      <circle cx="6.5" cy="4" r="2.3" fill="#1E293B" />
      <circle cx="-11" cy="9" r="3" fill="#FB7185" opacity="0.45" />
      <circle cx="11" cy="9" r="3" fill="#FB7185" opacity="0.45" />
      <path d="M -6 12 Q 0 18 6 12" stroke="#7C2D12" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Label Nama */}
      <rect x="-46" y="-44" width="92" height="19" rx="9.5" fill="#0F172A" fillOpacity="0.82" />
      <text x="0" y="-31" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        {character.name}
      </text>
    </g>
  );
}

function StudentCharacterSVG({ x, y, name, gender = "boy", shirtColor = "#16A34A" }) {
  const isGirl = gender === "girl";
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Baju Murid */}
      <path
        d="M -28 85 Q -26 38 0 38 Q 26 38 28 85 Z"
        fill={shirtColor}
        stroke="#0F172A"
        strokeWidth="1.8"
      />
      {/* Rambut Ekor Kuda untuk Perempuan */}
      {isGirl && (
        <>
          <circle cx="-21" cy="6" r="7" fill="#1E293B" />
          <circle cx="21" cy="6" r="7" fill="#1E293B" />
        </>
      )}
      {/* Wajah */}
      <circle cx="0" cy="10" r="17.5" fill="#FED7AA" stroke="#7C2D12" strokeWidth="1.8" />
      {/* Rambut Atas */}
      <path
        d={
          isGirl
            ? "M -18 8 Q -18 -12 0 -12 Q 18 -12 18 8 Q 9 1 0 5 Q -9 1 -18 8 Z"
            : "M -18 6 Q -19 -13 0 -13 Q 19 -13 18 6 Q 6 -1 -18 6 Z"
        }
        fill="#1E293B"
      />
      {/* Mata & Senyuman */}
      <circle cx="-6" cy="9" r="2.2" fill="#1E293B" />
      <circle cx="6" cy="9" r="2.2" fill="#1E293B" />
      <circle cx="-10" cy="13.5" r="2.8" fill="#FB7185" opacity="0.45" />
      <circle cx="10" cy="13.5" r="2.8" fill="#FB7185" opacity="0.45" />
      <path d="M -5.5 16 Q 0 21 5.5 16" stroke="#7C2D12" strokeWidth="1.9" fill="none" strokeLinecap="round" />
      {/* Label Nama Murid */}
      <rect x="-34" y="-31" width="68" height="18" rx="9" fill="#0F172A" fillOpacity="0.8" />
      <text x="0" y="-19" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        {name}
      </text>
    </g>
  );
}

/**
 * Melukis Satu Bekas Besar Berisi Banyak Guli Berwarna (atau objek cerita) di atas meja kelas
 */
function BigMarbleContainerCenterpiece({ x, y, objectType = "marble", objectLabel = "Guli Berwarna" }) {
  const isMarble = objectType === "marble";
  const jarItems = [
    { dx: -34, dy: 28, c: "#E11D48" },
    { dx: -17, dy: 30, c: "#EAB308" },
    { dx: 0, dy: 29, c: "#2563EB" },
    { dx: 17, dy: 30, c: "#16A34A" },
    { dx: 34, dy: 28, c: "#9333EA" },
    { dx: -28, dy: 12, c: "#2563EB" },
    { dx: -10, dy: 13, c: "#E11D48" },
    { dx: 8, dy: 12, c: "#EAB308" },
    { dx: 26, dy: 13, c: "#EA580C" },
    { dx: -32, dy: -4, c: "#16A34A" },
    { dx: -14, dy: -5, c: "#9333EA" },
    { dx: 4, dy: -4, c: "#E11D48" },
    { dx: 22, dy: -5, c: "#2563EB" },
    { dx: 35, dy: -3, c: "#EAB308" },
    { dx: -22, dy: -20, c: "#EA580C" },
    { dx: -4, dy: -21, c: "#16A34A" },
    { dx: 14, dy: -20, c: "#E11D48" },
    { dx: 29, dy: -19, c: "#EAB308" }
  ];

  const badgeText = isMarble ? "Bekas Besar Guli Berwarna" : `Bekas ${objectLabel}`;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Dulang Kiraan Kiri & Kanan */}
      <ellipse cx="-112" cy="36" rx="40" ry="13" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
      <SceneObjectIcon type={objectType} x={-124} y={33} r={7.5} colorHex="#E11D48" />
      <SceneObjectIcon type={objectType} x={-107} y={35} r={7.5} colorHex="#EAB308" />
      <SceneObjectIcon type={objectType} x={-94} y={32} r={7.5} colorHex="#2563EB" />

      <ellipse cx="112" cy="36" rx="40" ry="13" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
      <SceneObjectIcon type={objectType} x={100} y={33} r={7.5} colorHex="#16A34A" />
      <SceneObjectIcon type={objectType} x={116} y={35} r={7.5} colorHex="#E11D48" />
      <SceneObjectIcon type={objectType} x={128} y={32} r={7.5} colorHex="#EAB308" />

      {/* Bekas Kaca Besar di Tengah Meja */}
      <rect
        x="-54"
        y="-44"
        width="108"
        height="92"
        rx="18"
        fill="#E0F2FE"
        fillOpacity="0.65"
        stroke="#0284C7"
        strokeWidth="3"
      />
      {/* Penutup Bekas */}
      <rect x="-42" y="-56" width="84" height="13" rx="6" fill="#0F766E" stroke="#115E59" strokeWidth="2" />
      {/* Objek di Dalam Bekas Besar */}
      {jarItems.map((m, idx) => (
        <SceneObjectIcon key={idx} type={objectType} x={m.dx} y={m.dy} r={8.5} colorHex={m.c} index={idx} />
      ))}
      {/* Pantulan Cahaya Kaca */}
      <path d="M -42 -32 L -42 32" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.65" />

      {/* Papan Label Bekas */}
      <rect x="-92" y="54" width="184" height="22" rx="11" fill="#0F5132" />
      <text x="0" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        {badgeText}
      </text>
    </g>
  );
}

/**
 * Melukis Bakul / Bekas dengan BILANGAN TEPAT dan WARNA TEPAT objek seperti dalam teks cerita
 * Contoh: Bakul Aina (8 Guli Merah) & Bakul Adam (5 Guli Kuning)
 */
function ExactCountBasketGroup({ x, y, group, objectType }) {
  const count = Math.max(1, Math.min(20, group.count || 5));
  const displayCount = Math.min(count, 12);

  // Susun objek dalam baris kemas di atas/dalam bakul supaya murid boleh membilang satu demi satu
  const cols = displayCount <= 5 ? displayCount : Math.ceil(displayCount / 2);
  const spacingX = displayCount <= 6 ? 21 : 18.5;
  const items = [];

  for (let i = 0; i < displayCount; i++) {
    const row = i < cols ? 0 : 1;
    const col = i < cols ? i : i - cols;
    const rowItems = row === 0 ? cols : displayCount - cols;
    const offsetX = (col - (rowItems - 1) / 2) * spacingX;
    const offsetY = row === 0 ? -12 : -30;
    items.push({ id: i, x: offsetX, y: offsetY });
  }

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Latar Kad Kumpulan supaya objek jelas dibilang */}
      <rect
        x="-84"
        y="-56"
        width="168"
        height="104"
        rx="16"
        fill="#FFFFFF"
        fillOpacity="0.92"
        stroke={group.colorHex || "#0F5132"}
        strokeWidth="2.5"
      />

      {/* Bakul Anyaman di Bahagian Bawah */}
      <path
        d="M -68 2 L 68 2 L 54 36 Q 0 42 -54 36 Z"
        fill="#D97706"
        stroke="#78350F"
        strokeWidth="2"
      />
      <path d="M -60 12 L 60 12 M -56 24 L 56 24" stroke="#92400E" strokeWidth="1.4" opacity="0.65" />

      {/* Objek-objek dengan bilangan & warna tepat */}
      {items.map((pt, idx) => (
        <g key={pt.id}>
          <SceneObjectIcon
            type={objectType}
            x={pt.x}
            y={pt.y}
            r={8.5}
            colorHex={group.colorHex}
            index={idx}
          />
          <text
            x={pt.x}
            y={pt.y + 3}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="800"
            fontFamily="sans-serif"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}
          >
            {idx + 1}
          </text>
        </g>
      ))}

      {/* Label Pemilik & Bilangan Tepat */}
      <rect x="-78" y="52" width="156" height="22" rx="11" fill="#0F172A" fillOpacity="0.88" />
      <text x="0" y="67" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        {group.owner}: {group.summaryBadge}
      </text>
    </g>
  );
}

export default function StorySceneIllustration({ content, className = "w-full h-full object-cover" }) {
  const scene = analyzeStoryScene(content);
  const hasTwoGroups = scene.groups.length >= 2 && !scene.isBigContainerOfMarbles;
  const hasOneGroup = scene.groups.length === 1 && !scene.isBigContainerOfMarbles;

  // Warna latar mengikut setting cerita
  const wallColor =
    scene.setting === "bedroom"
      ? "#FEF3C7"
      : scene.setting === "orchard"
      ? "#DCFCE7"
      : scene.setting === "canteen"
      ? "#FFEDD5"
      : "#E6F4EA";

  const boardTitle =
    scene.setting === "bedroom"
      ? "Mengemas & Mengira di Bilik"
      : scene.setting === "orchard"
      ? "Kebun & Taman Sekolah"
      : scene.setting === "canteen"
      ? "Kantin Sekolah"
      : scene.setting === "bookshop"
      ? "Kedai Buku Sekolah"
      : "Aktiviti Matematik di Kelas";

  const student1 = scene.students[0] || { name: "Adam", gender: "boy" };
  const student2 = scene.students[1] || { name: "Aina", gender: "girl" };

  return (
    <svg
      viewBox="0 0 800 320"
      className={className}
      role="img"
      aria-label={`Ilustrasi situasi cerita: ${scene.settingLabel}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="storyWallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallColor} />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <linearGradient id="woodTableGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Dinding / Latar Belakang */}
      <rect x="0" y="0" width="800" height="320" fill="url(#storyWallGrad)" />

      {/* Tingkap Bilik Darjah / Bilik Rumah di Sebelah Kiri */}
      <g transform="translate(36, 22)">
        <rect x="0" y="0" width="118" height="110" rx="10" fill="#BAE6FD" stroke="#92400E" strokeWidth="5" />
        <circle cx="88" cy="28" r="14" fill="#FDE047" opacity="0.85" />
        <path d="M 4 92 Q 35 68 68 88 Q 92 70 114 90 L 114 106 L 4 106 Z" fill="#4ADE80" opacity="0.7" />
        <line x1="59" y1="0" x2="59" y2="110" stroke="#92400E" strokeWidth="4" />
        <line x1="0" y1="55" x2="118" y2="55" stroke="#92400E" strokeWidth="4" />
      </g>

      {/* Papan Tulis Kelas atau Rak Permainan Bilik */}
      {scene.setting === "bedroom" ? (
        <g transform="translate(260, 18)">
          <rect x="0" y="0" width="280" height="72" rx="10" fill="#FDE68A" stroke="#B45309" strokeWidth="3.5" />
          <text x="140" y="28" textAnchor="middle" fill="#78350F" fontSize="14" fontWeight="800" fontFamily="sans-serif">
            {boardTitle}
          </text>
          <text x="140" y="50" textAnchor="middle" fill="#92400E" fontSize="11.5" fontWeight="600" fontFamily="sans-serif">
            {hasTwoGroups
              ? `${scene.groups[0].owner} (${scene.groups[0].summaryBadge}) · ${scene.groups[1].owner} (${scene.groups[1].summaryBadge})`
              : `Mari Mengira ${scene.objectLabel} Bersama-sama!`}
          </text>
        </g>
      ) : (
        <g transform="translate(245, 16)">
          <rect x="0" y="0" width="310" height="82" rx="10" fill="#064E3B" stroke="#92400E" strokeWidth="5" />
          <text x="155" y="30" textAnchor="middle" fill="#A7F3D0" fontSize="13.5" fontWeight="800" fontFamily="sans-serif">
            {boardTitle}
          </text>
          <text x="155" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="sans-serif">
            {scene.isBigContainerOfMarbles
              ? "Mengira Guli Berwarna di Dalam Bekas Besar"
              : hasTwoGroups
              ? `${scene.groups[0].summaryBadge}  &  ${scene.groups[1].summaryBadge}`
              : hasOneGroup
              ? `Kiraan Hari Ini: ${scene.groups[0].summaryBadge}`
              : `Aktiviti: ${scene.objectLabel}`}
          </text>
        </g>
      )}

      {/* Jam Dinding Bilik Darjah di Sebelah Kanan */}
      <g transform="translate(690, 54)">
        <circle cx="0" cy="0" r="26" fill="#FFFFFF" stroke="#0F5132" strokeWidth="4" />
        <line x1="0" y1="0" x2="0" y2="-14" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="0" y1="0" x2="11" y2="0" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="0" cy="0" r="2.5" fill="#1E293B" />
      </g>

      {/* Watak Guru / Dewasa (jika disebut dalam cerita, cth: Cikgu Farah) dan Murid-murid */}
      {scene.adultCharacter ? (
        <>
          <AdultCharacterSVG x={145} y={136} character={scene.adultCharacter} />
          <StudentCharacterSVG x={585} y={145} name={student1.name} gender={student1.gender} shirtColor="#16A34A" />
          <StudentCharacterSVG x={675} y={148} name={student2.name} gender={student2.gender} shirtColor="#EA580C" />
        </>
      ) : (
        <>
          <StudentCharacterSVG x={145} y={142} name={student1.name} gender={student1.gender} shirtColor="#16A34A" />
          <StudentCharacterSVG x={655} y={142} name={student2.name} gender={student2.gender} shirtColor="#EA580C" />
        </>
      )}

      {/* Meja Kayu Aktiviti di Bahagian Bawah */}
      <path
        d="M 55 215 L 745 215 L 785 320 L 15 320 Z"
        fill="url(#woodTableGrad)"
        stroke="#78350F"
        strokeWidth="3"
      />
      <line x1="45" y1="224" x2="755" y2="224" stroke="#FDE68A" strokeWidth="2" opacity="0.45" />

      {/* OBJEK UTAMA DI ATAS MEJA — 100% SEPADAN DENGAN TEKS CERITA */}
      {scene.isBigContainerOfMarbles ? (
        <BigMarbleContainerCenterpiece
          x={375}
          y={178}
          objectType={scene.objectType}
          objectLabel={scene.objectLabel}
        />
      ) : hasTwoGroups ? (
        <>
          <ExactCountBasketGroup
            x={300}
            y={180}
            group={scene.groups[0]}
            objectType={scene.objectType}
          />
          <ExactCountBasketGroup
            x={495}
            y={180}
            group={scene.groups[1]}
            objectType={scene.objectType}
          />
        </>
      ) : hasOneGroup ? (
        <ExactCountBasketGroup
          x={400}
          y={180}
          group={scene.groups[0]}
          objectType={scene.objectType}
        />
      ) : (
        <BigMarbleContainerCenterpiece
          x={375}
          y={178}
          objectType={scene.objectType}
          objectLabel={scene.objectLabel}
        />
      )}
    </svg>
  );
}
