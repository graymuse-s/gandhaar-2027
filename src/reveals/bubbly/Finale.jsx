import { useEffect, useMemo, useState } from "react";
import { Download, RotateCcw, Share2 } from "lucide-react";
import Bubbly, { AccessoryArt } from "./Bubbly";
import { downloadBubblyPoster } from "./posterExport.jsx";

/** Neutral solo-or-group starry stage silhouette (used only when star.photo is empty). */
function MysterySilhouette({ borrowedItem }) {
  return (
    <g>
      {/* Radiant stage arch behind silhouettes */}
      <ellipse cx="200" cy="270" rx="164" ry="150" fill="rgba(255, 196, 61, 0.14)" />
      <ellipse cx="200" cy="275" rx="134" ry="118" fill="none" stroke="#ffc43d" strokeWidth="3" strokeDasharray="8 8" opacity="0.65" />

      {/* Two flanking mystery figures (suggests solo OR duo OR full band/group!) */}
      <g opacity="0.88">
        <path
          d="M110 198a28 28 0 1 1 0 56a28 28 0 1 1 0-56ZM52 388c4-68 28-112 58-112s54 44 58 112Z"
          fill="#180610"
          stroke="#ff8fc0"
          strokeWidth="3.5"
        />
        <path
          d="M290 198a28 28 0 1 1 0 56a28 28 0 1 1 0-56ZM232 388c4-68 28-112 58-112s54 44 58 112Z"
          fill="#180610"
          stroke="#ff8fc0"
          strokeWidth="3.5"
        />
      </g>

      {/* Center headliner figure — completely gender-neutral */}
      <circle cx="200" cy="176" r="46" fill="#12040c" stroke="#ffc43d" strokeWidth="5.5" />
      <path
        d="M114 398c8-96 42-154 86-154s78 58 86 154Z"
        fill="#12040c"
        stroke="#ffc43d"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      {/* Twinkling star accents */}
      <text x="86" y="138" fontSize="26" fill="#ffc43d">✦</text>
      <text x="296" y="138" fontSize="26" fill="#ffc43d">✦</text>
      <text x="200" y="196" textAnchor="middle" fontSize="64" fontFamily="Rozha One, serif" fill="#ffc43d">
        ?
      </text>
      <text
        x="200"
        y="354"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fontFamily="Baloo 2, sans-serif"
        letterSpacing="1.6"
        fill="#fff3dc"
      >
        WHO COULD IT BE?
      </text>
      {borrowedItem && (
        <g transform="translate(268 112)">
          <circle cx="28" cy="28" r="28" fill="#1d0714" stroke="#ffc43d" strokeWidth="3.5" />
          <g transform="translate(-8 -10) scale(0.18)">
            <AccessoryArt id={borrowedItem} />
          </g>
        </g>
      )}
    </g>
  );
}

/**
 * Finale sequence:
 * 1. "hook": MAIN HI HOON STAR! hook-step dance
 * 2. "shadow": record scratch, lights drop, footsteps, giant shadow rises behind her, hides behind dupatta
 * 3. "booted": knocked off screen as a twinkle
 * 4. "blackout": 1s pitch black pause
 * 5. "reveal": bank-by-bank lights + marquee bulbs + star centerpiece + letter-by-letter name + confetti & marigold petals
 * 6. "photobomb": Bubbly sneaks back holding a tiny phone for a selfie photobomb!
 */
export default function Finale({
  star,
  worn,
  lastItem,
  sound,
  reducedMotion,
  onReplay,
  onComplete,
}) {
  const [beat, setBeat] = useState(reducedMotion ? "photobomb" : "hook");
  const [litBanks, setLitBanks] = useState(reducedMotion ? 3 : 0);
  const [shownLetters, setShownLetters] = useState(reducedMotion ? (star.name || "").length : 0);
  const [flash, setFlash] = useState(false);
  const [shareNote, setShareNote] = useState("");

  const petals = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: (i * 29 + 7) % 100,
        delay: (i % 9) * 0.22,
        dur: 2.2 + (i % 5) * 0.45,
        kind: i % 3 === 0 ? "petal" : "confetti",
        color: ["#ffc43d", "#ff5fa2", "#ff8a1f", "#00b8a9", "#fff3dc"][i % 5],
      })),
    []
  );

  useEffect(() => {
    if (reducedMotion) {
      onComplete?.();
      return undefined;
    }

    const ids = [];
    const later = (fn, ms) => {
      ids.push(window.setTimeout(fn, ms));
    };

    // Scene 1: Hook step victory
    sound?.hookStep();

    // Scene 2: Record scratch + footsteps + giant shadow
    later(() => {
      setBeat("shadow");
      sound?.scratch();
      [0.35, 0.9, 1.45, 1.9].forEach((d) => sound?.step(d));
    }, 2200);

    // Scene 3: Booted off screen as a twinkle
    later(() => {
      setBeat("booted");
      sound?.wrong();
    }, 4900);

    // Scene 4: 1s dramatic blackout
    later(() => {
      setBeat("blackout");
    }, 5900);

    // Scene 5: Star arrives + bank-by-bank lights + marquee letter-by-letter reveal!
    later(() => {
      setBeat("reveal");
      sound?.finale();
      setLitBanks(1);
      later(() => {
        setLitBanks(2);
        sound?.marqueeTick(1);
      }, 280);
      later(() => {
        setLitBanks(3);
        sound?.marqueeTick(2);
      }, 560);

      const letters = String(star.name || "MYSTERY STAR").length;
      for (let i = 1; i <= letters; i++) {
        later(() => {
          setShownLetters(i);
          if (i % 2 === 1) sound?.marqueeTick(i % 5);
        }, 200 + i * 75);
      }
    }, 6950);

    // Scene 6: Bubbly sneaks back & photobombs with a tiny selfie phone!
    later(() => {
      setBeat("photobomb");
      setFlash(true);
      sound?.shutter();
      later(() => setFlash(false), 260);
      onComplete?.();
    }, 9300);

    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [onComplete, reducedMotion, sound, star.name]);

  const handlePoster = () => {
    sound?.button();
    downloadBubblyPoster(Array.from(worn), star.name);
  };

  const handleShare = async () => {
    sound?.button();
    const text = `I just played Bubbly the Star on Gandhaar 2027! ${star.name} is coming!`;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Bubbly the Star — Gandhaar 2027", text, url });
        setShareNote("Shared!");
        return;
      } catch {
        // user cancelled or unsupported -> fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareNote("Link copied!");
    } catch {
      setShareNote("Copy the URL from your browser bar!");
    }
    window.setTimeout(() => setShareNote(""), 2200);
  };

  const isStarPhase = beat === "reveal" || beat === "photobomb";
  const starName = String(star.name || "MYSTERY STAR");
  const marqueeBulbs = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div className={`bbl-finale beat-${beat} banks-${litBanks}`}>
      {flash && <div className="bbl-selfie-flash" aria-hidden="true" />}

      {/* Confetti + marigold petals during hook step & reveal */}
      {(beat === "hook" || isStarPhase) && !reducedMotion && (
        <div className="bbl-confetti-layer" aria-hidden="true">
          {petals.map((p) => (
            <i
              key={p.id}
              className={`bbl-bit ${p.kind === "petal" ? "is-petal" : ""}`}
              style={{
                left: `${p.left}%`,
                background: p.kind === "petal" ? "#ff9f1c" : p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.dur}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Pre-reveal beats (hook / shadow / booted) */}
      {!isStarPhase && beat !== "blackout" && (
        <>
          <div className="bbl-say bbl-finale-say" role="status" aria-live="polite">
            {beat === "hook" && "MAIN HI HOON STAR! Bow down, everyone!"}
            {beat === "shadow" && "...wait. Whose footsteps are those? Solo... or a whole crew?!"}
            {beat === "booted" && "WAIT—MY SPOTLIGHT—!!"}
          </div>

          <div className="bbl-finale-stage">
            {/* Giant rising mystery shadow */}
            {beat === "shadow" && <div className="bbl-giant-shadow" aria-hidden="true" />}

            <svg className="bbl-scene-svg" viewBox="0 0 400 450" overflow="visible">
              <Bubbly
                worn={worn}
                mood={beat === "hook" ? "hook" : beat === "shadow" ? "shocked" : "pout"}
                hidingBehindDupatta={beat === "shadow"}
                className={beat === "booted" ? "is-booted" : beat === "hook" ? "is-hook-step" : ""}
              />
            </svg>
            {beat === "booted" && <div className="bbl-twinkle" aria-hidden="true">✦</div>}
          </div>
        </>
      )}

      {/* 1s pure blackout */}
      {beat === "blackout" && <div className="bbl-blackout" aria-hidden="true" />}

      {/* Scene 5 & 6: Grand Star Reveal + Bubbly photobomb! */}
      {isStarPhase && (
        <div className="bbl-star-reveal">
          {/* Sequential marquee bulb bar */}
          <div className="bbl-marquee-strip" aria-hidden="true">
            {marqueeBulbs.map((b) => (
              <span
                key={b}
                className={`bbl-m-bulb${litBanks >= 3 || b < litBanks * 5 ? " is-on" : ""}`}
              />
            ))}
          </div>

          <div className="bbl-star-centerpiece">
            {star.photo ? (
              <img className="bbl-star-photo" src={star.photo} alt={starName} />
            ) : (
              <svg className="bbl-star-silhouette-svg" viewBox="0 0 400 450" aria-label="Mystery star silhouette">
                <MysterySilhouette borrowedItem={lastItem} />
              </svg>
            )}

            {/* Cute Bubbly sneaking back for a selfie photobomb! */}
            {beat === "photobomb" && (
              <div className="bbl-photobomb" aria-label="Bubbly photobombing with a selfie!">
                <svg viewBox="0 0 400 450">
                  <Bubbly worn={worn} mood="excited" photobombPhone />
                </svg>
              </div>
            )}
          </div>

          {/* Letter-by-letter marquee star name */}
          <div className="bbl-name-banner">
            <h2 className="bbl-marquee-name" aria-label={starName}>
              {starName.split("").map((ch, i) => (
                <span key={`${ch}-${i}`} className={i < shownLetters ? "is-lit" : ""}>
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </h2>
            {star.tagline && <p className="bbl-star-tagline">{star.tagline}</p>}

            <div className="bbl-end-actions">
              <button type="button" className="bbl-btn bbl-btn-gold" onClick={handlePoster}>
                <Download size={16} aria-hidden="true" />
                Save poster
              </button>
              <button type="button" className="bbl-btn bbl-btn-pink" onClick={handleShare}>
                <Share2 size={16} aria-hidden="true" />
                {shareNote || "Share"}
              </button>
              <button type="button" className="bbl-btn bbl-btn-cream" onClick={onReplay}>
                <RotateCcw size={16} aria-hidden="true" />
                Play again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
