import { useEffect, useState } from 'react';
import { FastForward, Maximize2, Minimize2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCinemaControls } from '../../pages/CinemaControlsContext';
import { mrAudio } from './audio';
import { clearProgress, DEFAULT_STATE, loadProgress, saveProgress } from './storage';
import OpeningSequence from './OpeningSequence';
import CinemaLobby from './CinemaLobby';
import Day1HocusPocus from './Day1HocusPocus';
import Day2Housefull from './Day2Housefull';
import Day3RoyalGupshap from './Day3RoyalGupshap';
import FourthReelFinale from './FourthReelFinale';
import './missingReels.css';

export default function MissingReelsExperience() {
  const { isAudioMuted, toggleAudio } = useCinemaControls();
  const [progress, setProgress] = useState(() => loadProgress());
  const [view, setView] = useState(() =>
    loadProgress().introComplete ? 'lobby' : 'opening'
  );
  // 'opening' | 'lobby' | 'day1' | 'day2' | 'day3' | 'fourth' | 'credits'
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    mrAudio.setLocalMuted(isAudioMuted);
  }, [isAudioMuted]);

  const handleToggleSound = () => {
    toggleAudio();
    if (isAudioMuted) {
      window.setTimeout(() => mrAudio.playTicketWhoosh(), 60);
    }
  };

  const handleCompleteOpening = (name) => {
    setProgress((prev) => ({
      ...prev,
      introComplete: true,
      visitorName: name || prev.visitorName || 'SUPERSTAR',
    }));
    setView('lobby');
  };

  const handleSkipIntro = () => {
    mrAudio.unlock();
    setProgress((prev) => ({
      ...prev,
      introComplete: true,
      visitorName: prev.visitorName || 'SUPERSTAR',
    }));
    setView('lobby');
  };

  const handleUnlockDay = (dayKey) => {
    setProgress((prev) => ({
      ...prev,
      unlocked: { ...prev.unlocked, [dayKey]: true },
    }));
  };

  const handleSelectCharacter = (dayKey, charObj) => {
    setProgress((prev) => ({
      ...prev,
      selectedCharacters: { ...prev.selectedCharacters, [dayKey]: charObj },
    }));
  };

  const handleUpdateRoyalLook = (slot, itemId) => {
    setProgress((prev) => ({
      ...prev,
      royalLook: { ...prev.royalLook, [slot]: itemId },
    }));
  };

  const handleReplayAll = () => {
    clearProgress();
    setProgress(DEFAULT_STATE);
    setView('opening');
  };

  return (
    <div className={`mr-root ${isFullscreen ? 'is-fullscreen' : ''}`}>
      <div className="mr-grain" aria-hidden="true" />

      <div className="mr-topbar">
        <div className="mr-brand">
          <span className="mr-brand-dot" aria-hidden="true" />
          <span>THE MISSING REELS</span>
        </div>

        <div className="mr-topbar-actions">
          {view === 'opening' ? (
            <button type="button" className="mr-pill-btn" onClick={handleSkipIntro}>
              <FastForward size={13} /> Skip Intro
            </button>
          ) : (
            <button type="button" className="mr-pill-btn" onClick={() => setView('opening')}>
              <RotateCcw size={13} /> Replay Intro
            </button>
          )}
          <button
            type="button"
            className={`mr-pill-btn ${!isAudioMuted ? 'is-active' : ''}`}
            onClick={handleToggleSound}
            aria-label={isAudioMuted ? 'Turn sound on' : 'Mute sound'}
          >
            {isAudioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            {isAudioMuted ? 'Muted' : 'Sound On'}
          </button>
          <button
            type="button"
            className="mr-pill-btn"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-label={isFullscreen ? 'Exit fullscreen theatre' : 'Enter fullscreen theatre'}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            {isFullscreen ? 'Exit Fullscreen' : 'Theatre Mode'}
          </button>
        </div>
      </div>

      <div className="mr-stage">
        {view === 'opening' && (
          <OpeningSequence
            initialName={progress.visitorName}
            onComplete={handleCompleteOpening}
          />
        )}

        {view === 'lobby' && (
          <CinemaLobby
            visitorName={progress.visitorName}
            unlocked={progress.unlocked}
            selectedCharacters={progress.selectedCharacters}
            fourthUnlocked={progress.fourthUnlocked}
            onSelectDay={(dayKey) => setView(dayKey)}
            onOpenFourthReel={() => setView('fourth')}
            onOpenCredits={() => setView('credits')}
          />
        )}

        {view === 'day1' && (
          <Day1HocusPocus
            isUnlocked={progress.unlocked.day1}
            selectedCharacter={progress.selectedCharacters.day1}
            onUnlock={() => handleUnlockDay('day1')}
            onSelectCharacter={(ch) => handleSelectCharacter('day1', ch)}
            onBackToLobby={() => setView('lobby')}
          />
        )}

        {view === 'day2' && (
          <Day2Housefull
            isUnlocked={progress.unlocked.day2}
            selectedCharacter={progress.selectedCharacters.day2}
            onUnlock={() => handleUnlockDay('day2')}
            onSelectCharacter={(ch) => handleSelectCharacter('day2', ch)}
            onBackToLobby={() => setView('lobby')}
          />
        )}

        {view === 'day3' && (
          <Day3RoyalGupshap
            isUnlocked={progress.unlocked.day3}
            selectedCharacter={progress.selectedCharacters.day3}
            royalLook={progress.royalLook}
            onUpdateRoyalLook={handleUpdateRoyalLook}
            onUnlock={() => handleUnlockDay('day3')}
            onSelectCharacter={(ch) => handleSelectCharacter('day3', ch)}
            onBackToLobby={() => setView('lobby')}
          />
        )}

        {(view === 'fourth' || view === 'credits') && (
          <FourthReelFinale
            mode={view}
            visitorName={progress.visitorName}
            unlocked={progress.unlocked}
            selectedCharacters={progress.selectedCharacters}
            onFourthUnlocked={() =>
              setProgress((prev) => ({ ...prev, fourthUnlocked: true }))
            }
            onBackToLobby={() => setView('lobby')}
            onReplayAll={handleReplayAll}
          />
        )}
      </div>
    </div>
  );
}
