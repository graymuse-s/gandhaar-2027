import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, RotateCcw, SkipForward, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useCinemaControls } from "../../pages/CinemaControlsContext";
import Bubbly, { AccessoryArt } from "./Bubbly";
import Wardrobe from "./Wardrobe";
import Surprises from "./Surprises";
import Finale from "./Finale";
import { createBubblySound } from "./sound";
import {
  COMPLIMENTS,
  CORRECT_CHEERS,
  DEFAULT_STAR,
  INTRO_BEATS,
  POKE_LINES,
  ROUND_HINTS,
  STORAGE_KEY,
  WRONG_INSULTS,
} from "./config";
import { ITEMS, ROUNDS, TOTAL_REQUIRED } from "./rounds";
import "./bubbly.css";

/**
 * BUBBLY THE STAR — Complete interactive cinema mini-game.
 * Props:
 *  - star: { name, tagline, photo }
 *  - onComplete: callback fired once the finale reveal completes
 */
export default function BubblyGame({ star: starProp, onComplete, inline = false }) {
  const star = useMemo(() => ({ ...DEFAULT_STAR, ...(starProp || {}) }), [starProp]);
  const { isAudioMuted, toggleAudio } = useCinemaControls();

  const [sound] = useState(() => (typeof window !== "undefined" ? createBubblySound() : null));
  useEffect(() => {
    sound?.setMuted(isAudioMuted);
  }, [isAudioMuted, sound]);
  useEffect(() => () => sound?.close(), [sound]);

  const [calmerMotion, setCalmerMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [seenBefore, setSeenBefore] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  // intro | curtain | play | finale
  const [stageMode, setStageMode] = useState("intro");
  const [introSpotDragged, setIntroSpotDragged] = useState(false);
  const [introStep, setIntroStep] = useState(0);
  const [typedLine, setTypedLine] = useState("");
  const [curtainShut, setCurtainShut] = useState(false);

  // Gameplay state
  const [roundIdx, setRoundIdx] = useState(0);
  const [worn, setWorn] = useState(() => new Set());
  const [got, setGot] = useState(() => new Set());
  const [lastItem, setLastItem] = useState("mic");
  const [light, setLight] = useState(100);
  const [retakes, setRetakes] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mood, setMood] = useState("idle");
  const [sayText, setSayText] = useState("");
  const [clues, setClues] = useState([]);
  const [surprise, setSurprise] = useState(null);
  const [dragZone, setDragZone] = useState(null);
  const [rejectedAnim, setRejectedAnim] = useState(null); // { key, id }
  const [sparkles, setSparkles] = useState([]);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [poked, setPoked] = useState(false);
  const [paparazzi, setPaparazzi] = useState(false);
  const [manualHint, setManualHint] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [compliment, setCompliment] = useState(null); // { id, text }
  const [hearts, setHearts] = useState([]);
  const [mouseChirp, setMouseChirp] = useState(false);

  const stageRef = useRef(null);
  const timersRef = useRef([]);
  const lastActiveRef = useRef(0);
  const pokeRef = useRef({ count: 0, lastAt: 0 });
  const playingRef = useRef(playing);
  const roundIdxRef = useRef(roundIdx);
  useEffect(() => {
    playingRef.current = playing;
    roundIdxRef.current = roundIdx;
  }, [playing, roundIdx]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);
  const later = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);
  useEffect(() => () => clearTimers(), [clearTimers]);

  // Intro Scene 1: Spotlight clunks on, misses Bubbly, she drags it onto herself -> Title slams in!
  useEffect(() => {
    if (stageMode !== "intro") return undefined;
    sound?.spotlightClunk();
    const id = window.setTimeout(() => {
      setIntroSpotDragged(true);
      sound?.pop();
    }, calmerMotion ? 200 : 850);
    return () => window.clearTimeout(id);
  }, [calmerMotion, sound, stageMode]);

  // Intro Scene 2: Typewriter dialogue + funny gibberish voice synth
  useEffect(() => {
    if (stageMode !== "intro" || calmerMotion) return undefined;
    const beat = INTRO_BEATS[introStep];
    if (!beat) return undefined;
    let i = 0;
    const iv = window.setInterval(() => {
      i += 1;
      setTypedLine(beat.text.slice(0, i));
      if (i % 3 === 0) sound?.gibberish();
      if (i >= beat.text.length) window.clearInterval(iv);
    }, 26);
    return () => window.clearInterval(iv);
  }, [calmerMotion, introStep, sound, stageMode]);

  // Random blinking loop
  useEffect(() => {
    if (calmerMotion) return undefined;
    let tid;
    const scheduleBlink = () => {
      tid = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 140);
        scheduleBlink();
      }, 2400 + Math.random() * 2800);
    };
    scheduleBlink();
    return () => window.clearTimeout(tid);
  }, [calmerMotion]);

  // Sleepy mood after 8s idle during active play
  useEffect(() => {
    if (stageMode !== "play" || !playing || surprise) return undefined;
    const iv = window.setInterval(() => {
      if (Date.now() - lastActiveRef.current > 8000) {
        setMood("sleepy");
      }
    }, 1000);
    return () => window.clearInterval(iv);
  }, [playing, stageMode, surprise]);

  // Spotlight timer & Retake mechanic (gentle pace, preserves ALL completed items!)
  useEffect(() => {
    if (stageMode !== "play" || !playing || surprise) return undefined;
    const iv = window.setInterval(() => {
      setLight((prev) => {
        const next = prev - 0.42;
        if (next <= 0) {
          setPlaying(false);
          setRetakes((r) => r + 1);
          setMood("sob");
          sound?.retake();
          setSayText("RETAKE! My light died. Don't worry, you keep what I'm wearing.");
          later(() => {
            setLight(100);
            setMood("idle");
            setSayText(ROUNDS[roundIdxRef.current]?.say || "");
            setPlaying(true);
          }, 2000);
          return 0;
        }
        return next;
      });
    }, 120);
    return () => window.clearInterval(iv);
  }, [later, playing, sound, stageMode, surprise]);

  // Eye tracking inside stage
  const handleStagePointerMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.45;
    setEyeOffset({
      x: ((e.clientX - cx) / rect.width) * 14,
      y: ((e.clientY - cy) / rect.height) * 10,
    });
  };

  // Single poke giggle + triple quick poke slap-away!
  const handlePoke = () => {
    lastActiveRef.current = Date.now();
    sound?.unlock();
    const now = Date.now();
    const p = pokeRef.current;
    if (now - p.lastAt < 1100) {
      p.count += 1;
    } else {
      p.count = 1;
    }
    p.lastAt = now;

    setPoked(true);
    later(() => setPoked(false), 450);

    if (p.count >= 3) {
      p.count = 0;
      setMood("offended");
      sound?.slap();
      setSayText(POKE_LINES[2]);
      later(() => {
        if (playingRef.current) setMood("idle");
      }, 950);
    } else {
      setMood("excited");
      sound?.giggle();
      setSayText(POKE_LINES[p.count - 1] || POKE_LINES[0]);
      if (!calmerMotion) {
        const hid = Date.now();
        setHearts([
          { id: `${hid}-1`, x: 34, y: 40 },
          { id: `${hid}-2`, x: 64, y: 36 },
        ]);
        later(() => setHearts([]), 750);
      }
      later(() => {
        if (playingRef.current) setMood("idle");
      }, 850);
    }
  };

  const handleUseHint = () => {
    if (stageMode !== "play" || !playing || surprise) return;
    sound?.unlock();
    sound?.sparkle();
    setManualHint(true);
    setSayText(ROUND_HINTS[roundIdx] || ROUNDS[roundIdx].say);
    later(() => setManualHint(false), 3600);
  };

  const handleCornerMouseTap = () => {
    sound?.unlock();
    sound?.mouse();
    setMouseChirp(true);
    burstSparkles(8);
    later(() => setMouseChirp(false), 1100);
  };

  const burstSparkles = useCallback(
    (count = 12) => {
      if (calmerMotion) return;
      const now = Date.now();
      setSparkles(
        Array.from({ length: count }, (_, i) => ({
          id: `${now}-${i}`,
          x: 28 + Math.random() * 44,
          y: 22 + Math.random() * 44,
          color: ["#ffc43d", "#ff5fa2", "#fff3dc", "#00b8a9"][i % 4],
        }))
      );
      later(() => setSparkles([]), 750);
    },
    [calmerMotion, later]
  );

  const startPlay = useCallback(() => {
    setStageMode("play");
    setRoundIdx(0);
    setGot(new Set());
    setLight(100);
    setPlaying(true);
    lastActiveRef.current = Date.now();
    setMood("idle");
    setSayText(ROUNDS[0].say);
  }, []);

  const handleIntroNext = () => {
    sound?.unlock();
    sound?.button();
    if (introStep + 1 < INTRO_BEATS.length) {
      setTypedLine("");
      setIntroStep((s) => s + 1);
      return;
    }
    // Velvet curtains close & reopen onto dressing room!
    setCurtainShut(true);
    later(() => {
      startPlay();
      setCurtainShut(false);
      sound?.yes();
    }, calmerMotion ? 160 : 950);
  };

  const handleSkipIntro = () => {
    clearTimers();
    sound?.button();
    setCurtainShut(false);
    startPlay();
  };

  const handleWatchReveal = () => {
    clearTimers();
    sound?.unlock();
    sound?.button();
    setPlaying(false);
    setSurprise(null);
    setStageMode("finale");
  };

  const finishSurpriseAndAdvance = useCallback(() => {
    setSurprise(null);
    setRoundIdx((r) => {
      const next = r + 1;
      setGot(new Set());
      setLight(100);
      setMood("idle");
      lastActiveRef.current = Date.now();
      setSayText(ROUNDS[next]?.say || "");
      setPlaying(true);
      return next;
    });
  }, []);

  const handleGiveItem = (key) => {
    if (!playing || surprise || stageMode !== "play") return;
    lastActiveRef.current = Date.now();
    setHasInteracted(true);
    setManualHint(false);
    sound?.unlock();

    const r = ROUNDS[roundIdx];
    if (r.want.includes(key) && !got.has(key)) {
      const nextGot = new Set(got);
      nextGot.add(key);
      const nextWorn = new Set(worn);
      nextWorn.add(key);
      setGot(nextGot);
      setWorn(nextWorn);
      setLastItem(key);
      setLight((l) => Math.min(100, l + 25));
      burstSparkles(14);
      const cid = Date.now();
      setCompliment({
        id: cid,
        text: COMPLIMENTS[(roundIdx + nextGot.size) % COMPLIMENTS.length],
      });
      later(() => setCompliment((cur) => (cur?.id === cid ? null : cur)), 950);
      sound?.snap();
      sound?.sparkle();

      // Item-specific delightful reaction!
      if (key === "jhumkas") sound?.jhumka();
      if (key === "bouffant" || key === "dupatta") sound?.violin();
      if (key === "gown" || key === "tiara" || key === "mic") {
        setPaparazzi(true);
        later(() => setPaparazzi(false), 900);
      }

      setMood(r.mood || "twirl");
      sound?.yes();

      if (nextGot.size < r.want.length) {
        const left = r.want.length - nextGot.size;
        setSayText(`${CORRECT_CHEERS[nextGot.size % CORRECT_CHEERS.length]} (${left} left)`);
        later(() => {
          if (playingRef.current) setMood("idle");
        }, 700);
        return;
      }

      // Round cleared!
      setPlaying(false);
      if (roundIdx === ROUNDS.length - 1) {
        setSayText("RED CARPET PERFECTION!!");
        later(() => setStageMode("finale"), 850);
        return;
      }

      // Unlock clue card!
      setClues((prev) => (prev.includes(r.clue) ? prev : [...prev, r.clue]));
      setSayText(`PERFECTION. ${r.clue}`);

      // Trigger short interactive mini-surprise between rounds!
      later(() => {
        if (r.surpriseAfter === "mouse") {
          sound?.mouse();
          setSurprise("mouse");
        } else if (r.surpriseAfter === "cat") {
          sound?.cat();
          setSurprise("cat");
        } else if (r.surpriseAfter === "sneeze") {
          sound?.sneeze();
          setMood("shocked");
          setSurprise("sneeze");
        } else {
          finishSurpriseAndAdvance();
        }
      }, 1750);
    } else if (!got.has(key)) {
      setLight((l) => Math.max(5, l - 12));
      setMood(key === "samosa" ? "shocked" : "offended");
      sound?.wrong();
      setRejectedAnim({ key, id: Date.now() });
      setSayText(WRONG_INSULTS[key] || WRONG_INSULTS.default);
      later(() => setRejectedAnim(null), 650);
      later(() => {
        if (playingRef.current) {
          setMood("idle");
          setSayText(ROUNDS[roundIdxRef.current]?.say || "");
        }
      }, 1600);
    }
  };

  const handleFinaleComplete = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage failure
    }
    setSeenBefore(true);
    onComplete?.();
  }, [onComplete]);

  const handleReplay = () => {
    clearTimers();
    sound?.button();
    setStageMode("intro");
    setIntroSpotDragged(false);
    setIntroStep(0);
    setTypedLine("");
    setCurtainShut(false);
    setRoundIdx(0);
    setWorn(new Set());
    setGot(new Set());
    setLastItem("mic");
    setLight(100);
    setRetakes(0);
    setPlaying(false);
    setMood("idle");
    setSayText("");
    setClues([]);
    setSurprise(null);
    setDragZone(null);
    setRejectedAnim(null);
    setSparkles([]);
    setManualHint(false);
    setHasInteracted(false);
    setCompliment(null);
    setHearts([]);
    setMouseChirp(false);
  };

  const doneCount =
    ROUNDS.slice(0, roundIdx).reduce((sum, r) => sum + r.want.length, 0) + got.size;
  const meterPct = stageMode === "finale" ? 100 : Math.round((doneCount / TOTAL_REQUIRED) * 100);
  const currentRound = ROUNDS[roundIdx] || ROUNDS[0];

  return (
    <div className={`bbl-root${inline ? " is-inline" : ""}${calmerMotion ? " is-calm" : ""}${paparazzi ? " is-paparazzi" : ""}`}>
      {/* Velvet curtains for transition between intro & dressing room */}
      <div className={`bbl-curtain bbl-curtain-l${curtainShut ? " is-shut" : ""}`} aria-hidden="true" />
      <div className={`bbl-curtain bbl-curtain-r${curtainShut ? " is-shut" : ""}`} aria-hidden="true" />

      {/* Top HUD bar */}
      <div className="bbl-top">
        <span className="bbl-meter-label">STAR</span>
        <div
          className="bbl-meter"
          role="progressbar"
          aria-label="Star meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={meterPct}
        >
          <div className="bbl-meter-fill" style={{ width: `${meterPct}%` }} />
        </div>

        <button
          type="button"
          className="bbl-top-btn"
          onClick={toggleAudio}
          aria-label={isAudioMuted ? "Turn audio on" : "Turn audio off"}
        >
          {isAudioMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <span>{isAudioMuted ? "Off" : "On"}</span>
        </button>

        <button
          type="button"
          className="bbl-top-btn"
          onClick={() => setCalmerMotion((c) => !c)}
          title="Toggle calmer animation mode"
        >
          <Sparkles size={14} />
          <span>{calmerMotion ? "Calm" : "Full"}</span>
        </button>

        {stageMode === "play" && playing && !surprise && (
          <button
            type="button"
            className="bbl-top-btn bbl-btn-pink"
            onClick={handleUseHint}
            aria-label="Show a hint for this round"
          >
            <Lightbulb size={14} />
            <span>Hint</span>
          </button>
        )}

        {stageMode !== "finale" && (
          <button
            type="button"
            className="bbl-top-btn bbl-btn-gold"
            onClick={stageMode === "intro" ? handleSkipIntro : handleWatchReveal}
          >
            <SkipForward size={14} />
            <span>Skip</span>
          </button>
        )}
      </div>

      {/* ---------- INTRO SCENE ---------- */}
      {stageMode === "intro" && (
        <div className="bbl-intro">
          <div
            className={`bbl-intro-spot${introSpotDragged ? " is-locked" : ""}`}
            aria-hidden="true"
          />

          <h1 className="bbl-intro-title">
            BUBBLY
            <span>THE STAR</span>
          </h1>

          <div className="bbl-intro-char">
            <svg viewBox="0 0 400 450" overflow="visible">
              <Bubbly
                worn={new Set()}
                mood={introSpotDragged ? (introStep === 2 ? "offended" : "excited") : "shocked"}
                eyeOffset={eyeOffset}
                blinking={blinking}
                poked={poked}
                interactive
                onPoke={handlePoke}
              />
            </svg>
          </div>

          <p className="bbl-intro-line" aria-live="polite">
            {(calmerMotion ? INTRO_BEATS[introStep]?.text : typedLine) || "\u00A0"}
          </p>

          <div className="bbl-intro-actions">
            <button type="button" className="bbl-btn bbl-btn-gold bbl-btn-big" onClick={handleIntroNext}>
              {INTRO_BEATS[introStep].button}
            </button>
            {seenBefore && (
              <button type="button" className="bbl-btn bbl-btn-cream" onClick={handleWatchReveal}>
                Watch reveal
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---------- DRESSING ROOM GAMEPLAY ---------- */}
      {stageMode === "play" && (
        <>
          <div
            ref={stageRef}
            className={`bbl-stage${dragZone ? " is-dropping" : ""}`}
            onPointerMove={handleStagePointerMove}
          >
            {/* Vintage bulb-lit dressing mirror backdrop + clickable tiny mouse assistant */}
            <div className="bbl-dressing-mirror" aria-hidden="true">
              <div className="bbl-mirror-bulbs">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
            </div>

            <button
              type="button"
              className="bbl-corner-mouse"
              onClick={handleCornerMouseTap}
              aria-label="Tap the tiny mouse assistant"
              title="Squeak!"
            >
              <svg viewBox="0 0 64 48" aria-hidden="true">
                <ellipse cx="34" cy="30" rx="16" ry="11" fill="#b7a4b1" stroke="#3a0b22" strokeWidth="3" />
                <circle cx="20" cy="18" r="8" fill="#ffb8d1" stroke="#3a0b22" strokeWidth="2.5" />
                <circle cx="38" cy="16" r="8" fill="#ffb8d1" stroke="#3a0b22" strokeWidth="2.5" />
                <circle cx="21" cy="28" r="2.5" fill="#3a0b22" />
                <circle cx="16" cy="32" r="2.8" fill="#ff5fa2" />
                <path d="M49 32 Q60 22 57 8" fill="none" stroke="#ff8fc0" strokeWidth="3" strokeLinecap="round" />
              </svg>
              {mouseChirp && <span className="bbl-mouse-chirp">Squeak!</span>}
            </button>

            {/* Shrinking spotlight */}
            <div
              className="bbl-spotlight"
              style={{ width: `${26 + light * 0.7}%` }}
              aria-hidden="true"
            />

            {/* Round badge + Clue strip */}
            <div className="bbl-round-pill">{currentRound.badge}</div>
            {clues.length > 0 && (
              <div className="bbl-clue-row" aria-label="Unlocked clues">
                {clues.map((c, idx) => (
                  <span key={idx} className="bbl-clue-chip">
                    {c}
                  </span>
                ))}
              </div>
            )}

            {/* Speech bubble with cute tail pointing to Bubbly */}
            <div className="bbl-say" role="status" aria-live="polite">
              {sayText}
              <span className="bbl-say-tail" aria-hidden="true" />
            </div>

            {/* Clear Round Goal Star Slots + First-Time Coaching Banner */}
            <div className="bbl-slot-row" aria-label={`${got.size} of ${currentRound.want.length} items found this round`}>
              {currentRound.want.map((w, i) => (
                <span key={w} className={`bbl-slot-star${i < got.size ? " is-filled" : ""}`}>
                  {i < got.size ? "★" : "☆"}
                </span>
              ))}
              {!hasInteracted && playing && !surprise && (
                <span className="bbl-coach-chip">👇 {currentRound.coachTip}</span>
              )}
            </div>

            {/* Idle humming music notes */}
            {mood === "idle" && !surprise && !calmerMotion && (
              <div className="bbl-notes" aria-hidden="true">
                <span>♪</span>
                <span>♫</span>
              </div>
            )}

            {/* Floating poke hearts */}
            {hearts.map((h) => (
              <span
                key={h.id}
                className="bbl-heart-pop"
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                aria-hidden="true"
              >
                ♥
              </span>
            ))}

            {/* Floating compliment sticker on correct snap */}
            {compliment && (
              <span key={compliment.id} className="bbl-compliment-pop" aria-hidden="true">
                {compliment.text}
              </span>
            )}

            {/* Glowing drop zone guide when dragging */}
            {dragZone && <div className={`bbl-drop-ring zone-${dragZone}`} aria-hidden="true" />}

            {/* Sparkles on correct snap */}
            {sparkles.map((s) => (
              <span
                key={s.id}
                className="bbl-sparkle"
                style={{ left: `${s.x}%`, top: `${s.y}%`, color: s.color }}
                aria-hidden="true"
              >
                ✦
              </span>
            ))}

            {/* Rejected item flung away */}
            {rejectedAnim && (
              <svg
                key={rejectedAnim.id}
                className="bbl-flung-item"
                viewBox={ITEMS[rejectedAnim.key].viewBox}
                aria-hidden="true"
              >
                <AccessoryArt id={rejectedAnim.key} />
              </svg>
            )}

            {/* Articulated Bubbly */}
            <svg className={`bbl-scene-svg${surprise === "sneeze" ? " bbl-hair-flying" : ""}`} viewBox="0 0 400 450" overflow="visible">
              <Bubbly
                worn={worn}
                mood={mood}
                eyeOffset={eyeOffset}
                blinking={blinking}
                poked={poked}
                interactive
                onPoke={handlePoke}
              />
            </svg>

            {/* Interactive mini-surprises between rounds */}
            <Surprises
              type={surprise}
              onMouseSound={() => sound?.mouse()}
              onCatTap={() => sound?.cat()}
              onDone={finishSurpriseAndAdvance}
            />
          </div>

          <Wardrobe
            worn={worn}
            requiredKeys={currentRound.want}
            hintActive={playing && (retakes >= 2 || manualHint)}
            disabled={!playing || Boolean(surprise)}
            stageRef={stageRef}
            onDropItem={handleGiveItem}
            onPickPop={() => sound?.pop()}
            onDragZoneChange={setDragZone}
          />
        </>
      )}

      {/* ---------- FINALE ---------- */}
      {stageMode === "finale" && (
        <Finale
          star={star}
          worn={worn}
          lastItem={lastItem}
          sound={sound}
          reducedMotion={calmerMotion}
          onReplay={handleReplay}
          onComplete={handleFinaleComplete}
        />
      )}

      {/* Quick replay button only when needed in play */}
      {stageMode === "play" && retakes > 0 && (
        <button
          type="button"
          className="bbl-retake-tag"
          onClick={handleReplay}
          title="Restart from intro"
        >
          <RotateCcw size={12} />
          <span>Retakes: {retakes}</span>
        </button>
      )}
    </div>
  );
}
