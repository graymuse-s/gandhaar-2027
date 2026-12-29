import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './cinemaProjector.css';
import {
  CHAPTERS,
  REQUIRED_WIND_RADIANS,
  getChapterById,
  getChapterIndex,
  preloadChapterAssets,
} from './chapters.js';
import {
  loadFreshSessionProgress,
  markChapterUnlocked,
  updateSelectedChapter,
  resetProgressForDev,
} from './ProgressManager.js';
import { cinemaProjectorAudio } from './audio.js';
import VintageProjector3D from './VintageProjector3D.jsx';
import WindingWheel from './WindingWheel.jsx';
import ProjectorBeam from './ProjectorBeam.jsx';
import ProjectorBreakdown from './ProjectorBreakdown.jsx';
import FireReveal from './FireReveal.jsx';
import PosterDisplay from './PosterDisplay.jsx';
import PosterNavigation from './PosterNavigation.jsx';

// Explicit deterministic experience state machine.
// Zero automatic day unlocks, zero timers switching posters, zero date locks.
const STATES = {
  INITIAL_PROJECTOR: 'INITIAL_PROJECTOR',
  WINDING_DAY_1: 'WINDING_DAY_1',
  REVEALING_DAY_1: 'REVEALING_DAY_1',
  DAY_1_UNLOCKED: 'DAY_1_UNLOCKED',
  WINDING_DAY_2: 'WINDING_DAY_2',
  REVEALING_DAY_2: 'REVEALING_DAY_2',
  DAY_2_UNLOCKED: 'DAY_2_UNLOCKED',
  WINDING_DAY_3: 'WINDING_DAY_3',
  REVEALING_DAY_3: 'REVEALING_DAY_3',
  DAY_3_UNLOCKED: 'DAY_3_UNLOCKED',
  POSTER_BROWSING: 'POSTER_BROWSING',
};

function windingStateFor(dayId) {
  if (dayId === 'day2') return STATES.WINDING_DAY_2;
  if (dayId === 'day3') return STATES.WINDING_DAY_3;
  return STATES.WINDING_DAY_1;
}

function revealingStateFor(dayId) {
  if (dayId === 'day2') return STATES.REVEALING_DAY_2;
  if (dayId === 'day3') return STATES.REVEALING_DAY_3;
  return STATES.REVEALING_DAY_1;
}

function unlockedStateFor(dayId) {
  if (dayId === 'day2') return STATES.DAY_2_UNLOCKED;
  if (dayId === 'day3') return STATES.DAY_3_UNLOCKED;
  return STATES.DAY_1_UNLOCKED;
}

function initMachine(savedProgress) {
  if (savedProgress.completed) {
    return {
      machineState: STATES.POSTER_BROWSING,
      activeChapterId: 'day1',
      revealSubStage: 'idle', // 'idle' | 'breakdown' | 'fire' | 'poster'
      browseChapterId: savedProgress.selectedChapter || 'day1',
      progress: savedProgress,
    };
  }
  return {
    machineState: STATES.INITIAL_PROJECTOR,
    activeChapterId: savedProgress.nextChapter || 'day1',
    revealSubStage: 'idle',
    browseChapterId: savedProgress.selectedChapter || 'day1',
    progress: savedProgress,
  };
}

function machineReducer(state, action) {
  switch (action.type) {
    case 'BEGIN_WINDING': {
      if (
        state.machineState !== STATES.INITIAL_PROJECTOR &&
        state.machineState !== windingStateFor(state.activeChapterId)
      ) {
        return state;
      }
      return {
        ...state,
        machineState: windingStateFor(state.activeChapterId),
        revealSubStage: 'idle',
      };
    }

    case 'START_BREAKDOWN': {
      const expectedWinding = windingStateFor(state.activeChapterId);
      if (
        state.machineState !== expectedWinding &&
        state.machineState !== STATES.INITIAL_PROJECTOR
      ) {
        return state;
      }
      return {
        ...state,
        machineState: revealingStateFor(state.activeChapterId),
        revealSubStage: 'breakdown',
      };
    }

    case 'START_FIRE': {
      if (state.revealSubStage !== 'breakdown') return state;
      return {
        ...state,
        revealSubStage: 'fire',
      };
    }

    case 'COMPLETE_REVEAL': {
      const expectedRev = revealingStateFor(state.activeChapterId);
      if (state.machineState !== expectedRev) return state;
      const nextProgress = markChapterUnlocked(state.progress, state.activeChapterId);
      if (state.activeChapterId === 'day3' && nextProgress.completed) {
        return {
          ...state,
          machineState: STATES.POSTER_BROWSING,
          revealSubStage: 'poster',
          browseChapterId: 'day3',
          progress: nextProgress,
        };
      }
      return {
        ...state,
        machineState: unlockedStateFor(state.activeChapterId),
        revealSubStage: 'poster',
        progress: nextProgress,
      };
    }

    case 'CONTINUE_NEXT_CHAPTER': {
      if (
        state.machineState !== STATES.DAY_1_UNLOCKED &&
        state.machineState !== STATES.DAY_2_UNLOCKED
      ) {
        return state;
      }
      const nextId = state.progress.nextChapter;
      if (!nextId) return state;
      return {
        ...state,
        machineState: STATES.INITIAL_PROJECTOR,
        activeChapterId: nextId,
        revealSubStage: 'idle',
      };
    }

    case 'BROWSE_SELECT': {
      if (state.machineState !== STATES.POSTER_BROWSING) return state;
      if (!state.progress.unlockedChapters.includes(action.chapterId)) return state;
      const nextProgress = updateSelectedChapter(state.progress, action.chapterId);
      return {
        ...state,
        browseChapterId: action.chapterId,
        progress: nextProgress,
      };
    }

    case 'DEV_RESET': {
      const empty = resetProgressForDev();
      return initMachine(empty);
    }

    default:
      return state;
  }
}

export default function ThemeReveal({ activeSection = 'themes' }) {
  const [state, dispatch] = useReducer(machineReducer, null, () =>
    initMachine(loadFreshSessionProgress())
  );

  const [muted, setMuted] = useState(true);
  const [wheelBounds, setWheelBounds] = useState(null);
  const [uiProgress, setUiProgress] = useState(0);
  const [uiSpeed, setUiSpeed] = useState(0);
  const [activeClueId, setActiveClueId] = useState(null);
  const [discoveredClues, setDiscoveredClues] = useState([]);
  const [overlayExpanded, setOverlayExpanded] = useState(false);

  const sectionRef = useRef(null);
  const revealLockRef = useRef(false);
  const continueLockRef = useRef(false);
  const breakdownTimerRef = useRef(null);
  const lungeRafRef = useRef(0);
  const lastUiSyncRef = useRef(0);

  // High-frequency physics values kept strictly in refs (zero re-renders on pointermove!)
  const simRef = useRef({
    wheelAngle: 0,
    totalWoundRad: 0,
    speed: 0,
    progress: 0,
    breaking: false,
    jamLunge: 0,
    takeupCoast: 0,
    tickAccum: 0,
    clueIndex: -1,
    hasEngaged: false,
  });

  const activeChapter = useMemo(
    () => getChapterById(state.activeChapterId),
    [state.activeChapterId]
  );
  const browseChapter = useMemo(
    () => getChapterById(state.browseChapterId),
    [state.browseChapterId]
  );

  const isRevealing =
    state.machineState === STATES.REVEALING_DAY_1 ||
    state.machineState === STATES.REVEALING_DAY_2 ||
    state.machineState === STATES.REVEALING_DAY_3;
  const isChapterPosterUnlocked =
    state.machineState === STATES.DAY_1_UNLOCKED ||
    state.machineState === STATES.DAY_2_UNLOCKED ||
    state.machineState === STATES.DAY_3_UNLOCKED;
  const isBrowsing = state.machineState === STATES.POSTER_BROWSING;
  const isProjectorStage =
    state.machineState === STATES.INITIAL_PROJECTOR ||
    state.machineState === STATES.WINDING_DAY_1 ||
    state.machineState === STATES.WINDING_DAY_2 ||
    state.machineState === STATES.WINDING_DAY_3 ||
    (isRevealing && state.revealSubStage === 'breakdown');

  const resetPhysics = useCallback(() => {
    if (breakdownTimerRef.current) {
      window.clearTimeout(breakdownTimerRef.current);
      breakdownTimerRef.current = null;
    }
    if (lungeRafRef.current) {
      window.cancelAnimationFrame(lungeRafRef.current);
      lungeRafRef.current = 0;
    }
    const s = simRef.current;
    s.wheelAngle = 0;
    s.totalWoundRad = 0;
    s.speed = 0;
    s.progress = 0;
    s.breaking = false;
    s.jamLunge = 0;
    s.takeupCoast = 0;
    s.tickAccum = 0;
    s.clueIndex = -1;
    s.hasEngaged = false;
    revealLockRef.current = false;
    continueLockRef.current = false;
    lastUiSyncRef.current = 0;
    setUiProgress(0);
    setUiSpeed(0);
    setActiveClueId(null);
    setDiscoveredClues([]);
    cinemaProjectorAudio.stopAllLoops();
  }, []);

  // Preload all 9 photorealistic clue/poster assets once
  useEffect(() => {
    preloadChapterAssets();
  }, []);

  // Development-only reset helper (not exposed in visitor UI)
  useEffect(() => {
    if (typeof window === 'undefined' || !import.meta.env.DEV) return undefined;
    window.__GANDHAAR_RESET_THEME_REVEAL__ = () => {
      resetPhysics();
      setOverlayExpanded(false);
      dispatch({ type: 'DEV_RESET' });
    };
    return () => {
      delete window.__GANDHAAR_RESET_THEME_REVEAL__;
    };
  }, [resetPhysics]);

  // Close expanded full-screen overlay when navigating to another sidebar section
  const [prevSection, setPrevSection] = useState(activeSection);
  if (activeSection !== prevSection) {
    setPrevSection(activeSection);
    if (activeSection !== 'themes' && overlayExpanded) {
      setOverlayExpanded(false);
    }
  }

  // Keyboard ArrowLeft / ArrowRight navigation in poster browsing mode
  useEffect(() => {
    if (!isBrowsing) return undefined;
    const onKeyDown = (e) => {
      if (activeSection !== 'themes') return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const idx = getChapterIndex(state.browseChapterId);
      if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        dispatch({ type: 'BROWSE_SELECT', chapterId: CHAPTERS[idx - 1].id });
      } else if (e.key === 'ArrowRight' && idx < CHAPTERS.length - 1) {
        e.preventDefault();
        dispatch({ type: 'BROWSE_SELECT', chapterId: CHAPTERS[idx + 1].id });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBrowsing, activeSection, state.browseChapterId]);

  const initiateBreakdown = useCallback(() => {
    if (revealLockRef.current) return;
    revealLockRef.current = true;

    const s = simRef.current;
    s.breaking = true;
    s.speed = 0;
    s.progress = 1;
    setUiProgress(1);
    setUiSpeed(0);
    // Guarantee all 3 clues for the active chapter are marked discovered before breakdown
    setDiscoveredClues([...activeChapter.clues]);
    setActiveClueId(activeChapter.clues[activeChapter.clues.length - 1] || null);

    dispatch({ type: 'START_BREAKDOWN' });
    cinemaProjectorAudio.playBreakdown();

    // Uneven mechanical jam lunge & brief take-up reel coast
    const start = performance.now();
    const step = (now) => {
      const t = (now - start) / 1000;
      if (t < 0.28) {
        s.jamLunge = -Math.sin((t / 0.28) * Math.PI) * 0.26;
      } else if (t < 0.56) {
        s.jamLunge = Math.sin(((t - 0.28) / 0.28) * Math.PI) * 0.1;
      } else {
        s.jamLunge = 0;
      }
      if (t < 0.78) {
        s.takeupCoast += (1 - t / 0.78) * 0.085;
      }
      if (t < 1.45) {
        lungeRafRef.current = window.requestAnimationFrame(step);
      }
    };
    lungeRafRef.current = window.requestAnimationFrame(step);

    if (breakdownTimerRef.current) window.clearTimeout(breakdownTimerRef.current);
    breakdownTimerRef.current = window.setTimeout(() => {
      s.breaking = false;
      s.jamLunge = 0;
      dispatch({ type: 'START_FIRE' });
    }, 1450);
  }, [activeChapter.clues]);

  // Gentle momentum decay ONLY — NEVER advances winding progress automatically!
  useEffect(() => {
    if (!isProjectorStage || state.revealSubStage === 'breakdown') return undefined;
    let last = performance.now();
    let rafId = 0;
    let uiAccum = 0;

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;

      // Coast smoothly down when user stops rotating
      s.speed = Math.max(0, s.speed - dt * 1.15);
      cinemaProjectorAudio.setMotorLevel(s.speed, s.progress);

      if (s.speed > 0.01) {
        s.tickAccum += s.speed * dt * (8 + s.progress * 9);
        if (s.tickAccum >= 1) {
          s.tickAccum -= 1;
          cinemaProjectorAudio.playSprocketClick(s.speed, s.progress);
        }
      }

      uiAccum += dt;
      if (uiAccum >= 0.05) {
        uiAccum = 0;
        setUiSpeed(s.speed);
        setUiProgress(s.progress);
        if (s.clueIndex >= 0) {
          const id = activeChapter.clues[s.clueIndex] || null;
          setActiveClueId((prev) => (prev === id ? prev : id));
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      cinemaProjectorAudio.stopAllLoops();
    };
  }, [isProjectorStage, state.revealSubStage, activeChapter.clues]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (breakdownTimerRef.current) window.clearTimeout(breakdownTimerRef.current);
      if (lungeRafRef.current) window.cancelAnimationFrame(lungeRafRef.current);
      cinemaProjectorAudio.stopAllLoops();
    };
  }, []);

  // Winding wheel callbacks — ONLY actual circular drag deltas advance progress!
  const handleWheelStart = useCallback(() => {
    if (revealLockRef.current) return;
    dispatch({ type: 'BEGIN_WINDING' });
    const s = simRef.current;
    if (!s.hasEngaged) {
      s.hasEngaged = true;
      cinemaProjectorAudio.playEngage();
    }
  }, []);

  const handleWindingDelta = useCallback(
    (absDeltaRad, signedDeltaRad) => {
      if (revealLockRef.current) return;
      const s = simRef.current;
      s.wheelAngle += signedDeltaRad;
      s.totalWoundRad += absDeltaRad;
      s.speed = Math.min(1, s.speed + absDeltaRad * 1.85);
      s.progress = Math.min(1, s.totalWoundRad / REQUIRED_WIND_RADIANS);

      // Deterministic clue discovery thresholds shared identically by Day 1, Day 2, and Day 3:
      // Clue 1 at 2%, Clue 2 at 34%, Clue 3 at 66% — never skipped even on fast drags!
      const clues = activeChapter.clues;
      let count = 0;
      if (s.progress >= 0.02) count = 1;
      if (s.progress >= 0.34) count = 2;
      if (s.progress >= 0.66) count = clues.length;

      const prevIdx = s.clueIndex;
      if (count > 0) {
        s.clueIndex = Math.min(clues.length - 1, count - 1);
      }

      if (s.progress >= 1) {
        initiateBreakdown();
        return;
      }

      const now = performance.now();
      const clueChanged = s.clueIndex !== prevIdx;
      if (clueChanged || now - lastUiSyncRef.current >= 45) {
        lastUiSyncRef.current = now;
        setUiProgress(s.progress);
        setUiSpeed(s.speed);
        if (count > 0) {
          const nextDiscovered = clues.slice(0, count);
          setDiscoveredClues((prev) =>
            prev.length === nextDiscovered.length &&
            prev.every((id, i) => id === nextDiscovered[i])
              ? prev
              : nextDiscovered
          );
          const currentClue = clues[s.clueIndex] || null;
          if (currentClue) setActiveClueId((prev) => (prev === currentClue ? prev : currentClue));
        }
      }
    },
    [activeChapter.clues, initiateBreakdown]
  );

  const handleWheelBounds = useCallback((b) => {
    setWheelBounds((prev) => {
      if (
        prev &&
        Math.abs(prev.cx - b.cx) < 1 &&
        Math.abs(prev.cy - b.cy) < 1 &&
        Math.abs(prev.radius - b.radius) < 1
      ) {
        return prev;
      }
      return b;
    });
  }, []);

  const handleRevealComplete = useCallback(() => {
    resetPhysics();
    dispatch({ type: 'COMPLETE_REVEAL' });
  }, [resetPhysics]);

  const handleContinueNextChapter = useCallback(() => {
    if (continueLockRef.current) return;
    continueLockRef.current = true;
    resetPhysics();
    setOverlayExpanded(false);
    dispatch({ type: 'CONTINUE_NEXT_CHAPTER' });
    window.requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [resetPhysics]);

  const handleBrowsePrev = useCallback(() => {
    const idx = getChapterIndex(state.browseChapterId);
    if (idx > 0) {
      dispatch({ type: 'BROWSE_SELECT', chapterId: CHAPTERS[idx - 1].id });
    }
  }, [state.browseChapterId]);

  const handleBrowseNext = useCallback(() => {
    const idx = getChapterIndex(state.browseChapterId);
    if (idx < CHAPTERS.length - 1) {
      dispatch({ type: 'BROWSE_SELECT', chapterId: CHAPTERS[idx + 1].id });
    }
  }, [state.browseChapterId]);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    cinemaProjectorAudio.setMuted(nextMuted);
    if (!nextMuted) cinemaProjectorAudio.playEngage();
  };

  // ========================================================================
  // POSTER BROWSING MODE (only after all 3 chapters are unlocked & revealed!)
  // ========================================================================
  if (isBrowsing) {
    return (
      <div
        ref={sectionRef}
        className="cp2-root cp2-browsing-root"
        data-machine-state={state.machineState}
        data-active-chapter={browseChapter.id}
      >
        <PosterDisplay
          chapter={browseChapter}
          variant="inline"
          footer={
            <PosterNavigation
              activeChapterId={browseChapter.id}
              onPrev={handleBrowsePrev}
              onNext={handleBrowseNext}
            />
          }
        />
        <button
          type="button"
          className="cp2-expand-btn"
          onClick={() => setOverlayExpanded(true)}
          aria-label="Open poster full screen"
        >
          Full View
        </button>

        {overlayExpanded && createPortal(
          <div
            className="cp2-browsing-overlay"
            data-overlay-chapter={browseChapter.id}
          >
            <PosterDisplay
              chapter={browseChapter}
              variant="overlay"
              footer={
                <PosterNavigation
                  activeChapterId={browseChapter.id}
                  onPrev={handleBrowsePrev}
                  onNext={handleBrowseNext}
                />
              }
            />
            <button
              type="button"
              className="cp2-overlay-close-btn"
              onClick={() => setOverlayExpanded(false)}
              aria-label="Close full screen poster"
            >
              Close
            </button>
          </div>,
          document.body
        )}
      </div>
    );
  }

  // ========================================================================
  // PROJECTOR / BREAKDOWN / FIRE REVEAL / SINGLE-CHAPTER UNLOCKED VIEW
  // ========================================================================
  const isBreakdown = state.revealSubStage === 'breakdown';
  const showFireOverlay = isRevealing && state.revealSubStage === 'fire';
  const showUnlockedPosterOverlay = isChapterPosterUnlocked && activeSection === 'themes';

  return (
    <div
      ref={sectionRef}
      className={`cp2-root${isBreakdown ? ' is-breakdown' : ''}`}
      data-machine-state={state.machineState}
      data-active-chapter={activeChapter.id}
      data-sub-stage={state.revealSubStage}
      data-progress={Math.round(uiProgress * 100)}
      style={{ '--cp2-accent': activeChapter.projector.accentCss }}
    >
      {/* Subtle top status header (ZERO skip buttons, ZERO locked-chapter jump links) */}
      <div className="cp2-topbar">
        <div className="cp2-topbar-brand">
          <span>GANDHAAR 2027</span>
          <span className="cp2-topbar-sep">·</span>
          <span>{activeChapter.chapterLabel}</span>
          <span className="cp2-lock-chip">
            {activeChapter.label} · LOCKED
          </span>
        </div>

        <button
          type="button"
          className="cp2-sound-btn"
          onClick={toggleSound}
          aria-pressed={!muted}
        >
          {muted ? 'Sound Off' : 'Sound On'}
        </button>
      </div>

      {/* Main 3D Vintage Projector + Projection Screen Stage */}
      <div className="cp2-stage">
        <div className="cp2-projector-col">
          <div className="cp2-instruction-box">
            <p className="cp2-instruction">{activeChapter.instruction}</p>
            <p className="cp2-sub-instruction">{activeChapter.subInstruction}</p>
          </div>

          <div className="cp2-projector-viewport">
            <VintageProjector3D
              chapter={activeChapter}
              simRef={simRef}
              isBreakdown={isBreakdown}
              onWheelBounds={handleWheelBounds}
            />

            {/* Physical circular drag hotspot overlaid directly on the 3D winding wheel */}
            <WindingWheel
              bounds={wheelBounds}
              progress={uiProgress}
              accent={activeChapter.projector.accentCss}
              disabled={isBreakdown || showFireOverlay || isChapterPosterUnlocked}
              onStartDrag={handleWheelStart}
              onWindingDelta={handleWindingDelta}
            />

            {/* Mechanical breakdown sparks/smoke/warning badge */}
            <ProjectorBreakdown chapter={activeChapter} active={isBreakdown} />
          </div>
        </div>

        {/* Projection Screen receiving the beam & theme-specific photorealistic clues */}
        <div className="cp2-screen-col">
          <ProjectorBeam
            key={activeChapter.id}
            chapter={activeChapter}
            activeClueId={activeClueId}
            discoveredClues={discoveredClues}
            speed={uiSpeed}
            progress={uiProgress}
            isBreakdown={isBreakdown}
          />
        </div>
      </div>

      {/* Strict sequential status indicators (read-only: cannot jump to locked chapters!) */}
      <div className="cp2-chapter-dots" aria-label="Chapter unlock progress">
        {CHAPTERS.map((ch) => {
          const unlocked = state.progress.unlockedChapters.includes(ch.id);
          const isCurrent = ch.id === activeChapter.id;
          return (
            <div
              key={ch.id}
              className={`cp2-dot-item${unlocked ? ' is-unlocked' : ''}${isCurrent ? ' is-current' : ''}`}
              style={{ '--cp2-dot-color': ch.projector.accentCss }}
            >
              <span className="cp2-dot-circle" aria-hidden="true" />
              <span>{ch.label}</span>
              <span className="cp2-dot-status">
                {unlocked ? 'UNLOCKED' : isCurrent ? 'ACTIVE' : 'LOCKED'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Full-content-area burning-film transition revealing the chapter's poster */}
      {showFireOverlay && (
        <FireReveal chapter={activeChapter} onRevealComplete={handleRevealComplete}>
          <PosterDisplay
            chapter={activeChapter}
            variant="overlay"
            footer={
              activeChapter.continueLabel ? (
                <button
                  type="button"
                  className="cp2-continue-btn"
                  disabled
                  aria-hidden="true"
                >
                  {activeChapter.continueLabel}
                </button>
              ) : null
            }
          />
        </FireReveal>
      )}

      {/* Unlocked Day 1 / Day 2 full-area poster waiting for intentional Continue click */}
      {showUnlockedPosterOverlay && createPortal(
        <div
          className="cp2-unlocked-overlay"
          data-unlocked-chapter={activeChapter.id}
        >
          <PosterDisplay
            chapter={activeChapter}
            variant="overlay"
            footer={
              activeChapter.continueLabel ? (
                <button
                  type="button"
                  className="cp2-continue-btn"
                  onClick={handleContinueNextChapter}
                  style={{
                    borderColor: getChapterById(activeChapter.nextChapterId).fire.primary,
                    boxShadow: `0 0 32px ${getChapterById(activeChapter.nextChapterId).fire.primary}55`,
                  }}
                >
                  {activeChapter.continueLabel}
                </button>
              ) : null
            }
          />
        </div>,
        document.body
      )}
    </div>
  );
}
