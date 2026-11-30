// src/lib/childSessionToken.js
// Holds the server-signed HMAC-SHA256 child session token strictly in JS memory
// (never persisted to localStorage or sessionStorage).

let activeChildSessionToken = null;

export function setChildSessionToken(token) {
  activeChildSessionToken = typeof token === "string" && token.length > 0 ? token : null;
}

export function getChildSessionToken() {
  return activeChildSessionToken;
}

export function clearChildSessionToken() {
  activeChildSessionToken = null;
}
