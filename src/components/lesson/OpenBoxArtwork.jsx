import React from "react";

// Shared shape for Teroka, Cuba, Ingat, and Pengukuhan. Keep its angle and
// colors identical when the contents change. Empty means the floor is visible.
export function OpenBoxInterior() {
  return <g data-box-part="interior">
    <ellipse cx="80" cy="109" rx="58" ry="6" fill="#594A3C" opacity=".13" />
    <path d="M17 54L34 16H121L144 54L138 102H22Z" fill="#91B8EA" stroke="#24496D" strokeWidth="2.8" strokeLinejoin="round" />
    <path d="M17 54L34 16H121L144 54H17Z" fill="#D7EAFF" stroke="#24496D" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M37 23H118L135 49H27Z" fill="#35618B" stroke="#24496D" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M41 35H114L130 49H31Z" fill="#A4C5EA" />
    <path d="M37 23L41 35L31 49H27ZM118 23L114 35L130 49H135Z" fill="#527DA5" />
  </g>;
}
export function OpenBoxFront() {
  return <g data-box-part="front">
    <path d="M17 54H144L138 102H22Z" fill="#78A6DD" stroke="#24496D" strokeWidth="2.8" strokeLinejoin="round" />
    <path d="M113 55H144L138 101H110Z" fill="#618FC9" />
    <path d="M113 56L110 100M32 88H99" fill="none" stroke="#24496D" strokeOpacity=".48" strokeWidth="1.6" />
    <path d="M19 55H142" fill="none" stroke="#CDE4FD" strokeWidth="2.4" />
  </g>;
}
