import { useState } from "react";

/**
 * Interactive mini-surprises between rounds:
 * - "mouse": tiny mouse assistant trips carrying hangers, drops them, pretends nothing happened
 * - "cat": mischievous cat steals the tiara; dodges once before dropping it on tap!
 * - "sneeze": dramatic sneeze launches bouffant into the air
 */
export default function Surprises({ type, onDone, onCatTap, onMouseSound }) {
  const [catTaps, setCatTaps] = useState(0);

  if (!type) return null;

  if (type === "mouse") {
    return (
      <div className="bbl-surprise bbl-surprise-mouse" role="status" aria-live="polite">
        <button
          type="button"
          className="bbl-mouse-btn"
          onClick={() => {
            onMouseSound?.();
            onDone?.();
          }}
        >
          <svg viewBox="0 0 160 86" className="bbl-mouse-svg" aria-hidden="true">
            {/* Scattered hangers cleanly on the left */}
            <path d="M12 66 l18 -14 l18 14 z" fill="none" stroke="#ffc43d" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M30 52 q0 -8 7 -8" fill="none" stroke="#ffc43d" strokeWidth="3" />
            <path d="M48 70 l16 -12 l16 12 z" fill="none" stroke="#ff5fa2" strokeWidth="3.5" strokeLinejoin="round" />
            {/* Tiny mouse assistant cleanly on the right */}
            <ellipse cx="116" cy="56" rx="18" ry="12" fill="#a997a3" stroke="#3a0b22" strokeWidth="3" />
            <circle cx="102" cy="44" r="8" fill="#ffb8d1" stroke="#3a0b22" strokeWidth="2.5" />
            <circle cx="120" cy="42" r="8" fill="#ffb8d1" stroke="#3a0b22" strokeWidth="2.5" />
            <circle cx="102" cy="52" r="2.5" fill="#3a0b22" />
            <path d="M132 58 Q148 48 144 30" fill="none" stroke="#ff8fc0" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="96" cy="58" r="3" fill="#ff5fa2" />
          </svg>
          <span>Squeak! &ldquo;Wasn&apos;t me!&rdquo; — Tap to continue</span>
        </button>
      </div>
    );
  }

  if (type === "cat") {
    const dodged = catTaps === 1;
    return (
      <div className={`bbl-surprise bbl-surprise-cat${dodged ? " is-dodged" : ""}`} role="alert">
        <button
          type="button"
          className="bbl-cat-btn"
          onClick={() => {
            onCatTap?.(catTaps + 1);
            if (catTaps === 0) {
              setCatTaps(1);
            } else {
              onDone?.();
            }
          }}
        >
          <svg viewBox="0 0 130 110" className="bbl-cat-svg" aria-hidden="true">
            {/* Stolen sparkling tiara on head */}
            <path d="M40 36 L38 14 L56 26 L65 8 L74 26 L92 14 L90 36 Z" fill="#ffd84d" stroke="#3a0b22" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="65" cy="24" r="4.5" fill="#ff2e7e" />
            {/* Cat ears & mischievous face */}
            <path d="M36 46 L30 22 L54 38 Z" fill="#2b1926" stroke="#3a0b22" strokeWidth="3" />
            <path d="M94 46 L100 22 L76 38 Z" fill="#2b1926" stroke="#3a0b22" strokeWidth="3" />
            <ellipse cx="65" cy="62" rx="34" ry="26" fill="#2b1926" stroke="#3a0b22" strokeWidth="4" />
            <ellipse cx="52" cy="58" rx="6" ry="7" fill="#ffc43d" />
            <ellipse cx="78" cy="58" rx="6" ry="7" fill="#ffc43d" />
            <rect x="51" y="54" width="2.5" height="9" fill="#1d0714" />
            <rect x="77" y="54" width="2.5" height="9" fill="#1d0714" />
            <path d="M59 72 Q65 78 71 72" fill="none" stroke="#ff8fc0" strokeWidth="3" strokeLinecap="round" />
            {/* Tail */}
            <path d="M96 78 Q118 76 116 52" fill="none" stroke="#2b1926" strokeWidth="8" strokeLinecap="round" />
          </svg>
          <span>
            {dodged
              ? "HISS! Missed once — tap again to get the tiara!"
              : "OH NO! A cat stole the tiara! Tap the cat!"}
          </span>
        </button>
      </div>
    );
  }

  if (type === "sneeze") {
    return (
      <div className="bbl-surprise bbl-surprise-sneeze" role="status" aria-live="polite">
        <button type="button" className="bbl-sneeze-btn" onClick={() => onDone?.()}>
          <span>💨 ACHOO!! My bouffant flew off! Tap to catch it!</span>
        </button>
      </div>
    );
  }

  return null;
}
