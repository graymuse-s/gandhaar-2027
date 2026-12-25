import { renderToStaticMarkup } from "react-dom/server";
import Bubbly from "./Bubbly";

/**
 * Generates a downloadable PNG poster (800x1100) rendered directly from Bubbly's
 * actual customized SVG artwork (NOT a webpage screenshot).
 */
export function downloadBubblyPoster(wornKeys = [], starName = "") {
  const wornSet = new Set(wornKeys);
  const charMarkup = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 450">
      <Bubbly worn={wornSet} mood="excited" />
    </svg>
  );

  const inner = charMarkup.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const safeStar = String(starName || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const posterSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1100" viewBox="0 0 400 550">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="68%">
        <stop offset="0%" stop-color="#7a1c48"/>
        <stop offset="100%" stop-color="#1d0714"/>
      </radialGradient>
    </defs>
    <rect width="400" height="550" fill="url(#bg)"/>
    <rect x="12" y="12" width="376" height="526" rx="18" fill="none" stroke="#ffc43d" stroke-width="6"/>
    <rect x="20" y="20" width="360" height="510" rx="12" fill="none" stroke="#ff5fa2" stroke-width="2" stroke-dasharray="6 6"/>
    <text x="200" y="54" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="14" letter-spacing="4" fill="#fff3dc">GANDHAAR 2027</text>
    <text x="200" y="96" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="38" fill="#ffc43d">BUBBLY IN</text>
    <g transform="translate(26, 98) scale(0.87)">${inner}</g>
    <text x="200" y="492" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="22" fill="#fff3dc">PICTURE ABHI BAAKI HAI</text>
    ${
      safeStar
        ? `<text x="200" y="518" text-anchor="middle" font-family="Georgia, serif" font-size="12" letter-spacing="2" fill="#ffc43d">${safeStar}</text>`
        : ""
    }
  </svg>`;

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 1100;
    canvas.getContext("2d").drawImage(img, 0, 0);
    const a = document.createElement("a");
    a.download = "bubbly-gandhaar-poster.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(posterSvg)}`;
}
