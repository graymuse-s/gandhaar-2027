import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Layout from './components/Layout';
import { cinemaAudio } from './services/cinemaSound';
import { CinemaHudControls } from './components/ProjectorBeamChoreo';
import { CinemaControlsProvider, useCinemaControls } from './pages/CinemaControlsContext';
import { NAV_ITEMS } from './assets/data/navItems';

import IntroAnimation from './pages/intro-animation/IntroAnimation';
import EventDetailPage from './pages/events/EventDetailPage';
import EventsBillboard from './pages/events/EventsBillboard';
import EventsPage from './pages/events/EventsPage';
import ThemeReveal from './themes/cinema-projector/ThemeReveal';
import Schedule from './pages/schedule/Schedule';
import LastCoachGame from './reveals/last-coach/LastCoachGame';
import GalleryPage from './pages/gallery/GalleryPage';
import Aboutus from './pages/about-us/aboutus';
import MeetTheTeam from './pages/meet-the-team/meetTheTeam';

const SECTION_ORDER = [
  'home',
  'events',
  'themes',
  'schedule',
  'star-lineup',
  'image',
  'about',
  'team',
];

function parseHashRoute() {
  const hash = window.location.hash || '';
  const eventMatch = hash.match(/^#\/event\/([^/?#]+)/);
  if (eventMatch) {
    return { view: 'detail', eventId: decodeURIComponent(eventMatch[1]) };
  }
  if (hash.toLowerCase() === '#/events/lineup') {
    return { view: 'lineup', eventId: null };
  }
  return { view: 'stack', eventId: null };
}

function getCleanBaseUrl() {
  const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const cleanPath = pathname === '/schedule' ? '/' : window.location.pathname;
  return `${cleanPath}${window.location.search}`;
}

function SectionTitleBanner({ item, index }) {
  const reelNumber = String(index + 1).padStart(2, '0');
  const title =
    item?.id === 'home'
      ? 'Cinema Chronicles'
      : item?.pageTitle || item?.label || 'Cinema Chronicles';

  return (
    <header className="reel-title-banner" data-reel={reelNumber}>
      <h2 className="reel-title-script">{title}</h2>
    </header>
  );
}

function GandhaarShell() {
  const { isAudioMuted, beamsEnabled, toggleAudio, toggleBeams } = useCinemaControls();
  const [leverTriggerKey, setLeverTriggerKey] = useState(0);

  const handleIntroComplete = useCallback(() => {
    window.__GANDHAAR_INTRO_ACTIVE__ = false;
    cinemaAudio.setIntroLocked(false);
    setLeverTriggerKey((k) => k + 1);
    if (!isAudioMuted && !cinemaAudio.isMuted()) {
      cinemaAudio.playPremiereFlourish();
    }
  }, [isAudioMuted]);

  const orderedSections = useMemo(() => {
    const raw = Array.isArray(NAV_ITEMS) ? NAV_ITEMS : [];
    const byId = new Map(raw.map((item) => [item.id, item]));

    const ordered = SECTION_ORDER.map(
      (id) =>
        byId.get(id) || {
          id,
          pageTitle: id
            .split('-')
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' '),
        }
    );

    raw.forEach((item) => {
      if (!SECTION_ORDER.includes(item.id)) {
        ordered.push(item);
      }
    });

    return ordered;
  }, []);

  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') return { view: 'stack', eventId: null };
    return parseHashRoute();
  }, []);

  const [activeTab, setActiveTab] = useState(() =>
    initialRoute.view === 'lineup' ? 'events' : 'home'
  );
  const [lineupOpen, setLineupOpen] = useState(() => initialRoute.view === 'lineup');
  const [eventId, setEventId] = useState(() => initialRoute.eventId);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [scheduleEvent, setScheduleEvent] = useState(null);

  const sectionRefs = useRef({});
  const returnSourceRef = useRef(initialRoute.view === 'detail' ? 'events-lineup' : null);
  const isProgrammaticScrollRef = useRef(false);
  const scrollUnlockTimerRef = useRef(null);
  const skipNextHashChangeRef = useRef(false);

  const isStandaloneView = Boolean(eventId || lineupOpen);

  const setHashSilently = useCallback((nextHash) => {
    skipNextHashChangeRef.current = true;
    const baseUrl = getCleanBaseUrl();
    window.history.replaceState(null, '', nextHash ? `${baseUrl}${nextHash}` : baseUrl);
    window.setTimeout(() => {
      skipNextHashChangeRef.current = false;
    }, 50);
  }, []);

  const scrollToSection = useCallback((tabId, behavior = 'smooth') => {
    const target =
      sectionRefs.current[tabId] || document.getElementById(`section-${tabId}`);
    if (!target) return;

    isProgrammaticScrollRef.current = true;
    target.scrollIntoView({ behavior, block: 'start' });

    if (scrollUnlockTimerRef.current) {
      window.clearTimeout(scrollUnlockTimerRef.current);
    }
    scrollUnlockTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, behavior === 'auto' ? 250 : 900);
  }, []);

  useEffect(() => {
    if (window.history.scrollRestoration) {
      window.history.scrollRestoration = 'manual';
    }

    const bootRoute = parseHashRoute();
    if (bootRoute.view !== 'stack') {
      return;
    }

    const cleanUrl = getCleanBaseUrl();
    if (window.location.hash || window.location.pathname !== cleanUrl.split('?')[0]) {
      window.history.replaceState(null, '', cleanUrl);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (skipNextHashChangeRef.current) return;
      const next = parseHashRoute();

      if (next.view === 'detail') {
        setEventId(next.eventId);
        setLineupOpen(false);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (next.view === 'lineup') {
        setEventId(null);
        setScheduleEvent(null);
        setLineupOpen(true);
        setActiveTab('events');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      setEventId(null);
      setScheduleEvent(null);
      setLineupOpen(false);
      setActiveTab('events');
      window.requestAnimationFrame(() => scrollToSection('events', 'auto'));
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [scrollToSection]);

  useEffect(() => {
    if (isStandaloneView || orderedSections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topSectionId = visible[0]?.target?.dataset?.sectionId;
        if (topSectionId) setActiveTab(topSectionId);
      },
      { rootMargin: '-16% 0px -64% 0px', threshold: 0.05 }
    );

    orderedSections.forEach((item) => {
      const el = sectionRefs.current[item.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isStandaloneView, orderedSections]);

  useEffect(() => {
    return () => {
      if (scrollUnlockTimerRef.current) window.clearTimeout(scrollUnlockTimerRef.current);
    };
  }, []);

  const openEvent = useCallback(
    (id, meta = null, fromSource = 'events-lineup') => {
      const normalized = String(id);
      returnSourceRef.current = fromSource;
      setScheduleEvent(meta);
      setLineupOpen(false);
      setEventId(normalized);
      setHashSilently(`#/event/${encodeURIComponent(normalized)}`);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [setHashSilently]
  );

  const openEventsLineup = useCallback(() => {
    returnSourceRef.current = 'events';
    setScheduleEvent(null);
    setEventId(null);
    setLineupOpen(true);
    setActiveTab('events');
    setHashSilently('#/events/lineup');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [setHashSilently]);

  const closeEventsLineup = useCallback(
    (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      isProgrammaticScrollRef.current = true;
      setEventId(null);
      setScheduleEvent(null);
      setLineupOpen(false);
      setActiveTab('events');
      setHashSilently('');

      window.requestAnimationFrame(() => {
        scrollToSection('events', 'auto');
        window.requestAnimationFrame(() => {
          scrollToSection('events', 'auto');
        });
      });
    },
    [scrollToSection, setHashSilently]
  );

  const closeEventToLineup = useCallback(() => {
    const source = returnSourceRef.current;
    returnSourceRef.current = null;
    setScheduleEvent(null);
    setEventId(null);

    if (source === 'schedule') {
      setLineupOpen(false);
      setActiveTab('schedule');
      setHashSilently('');
      window.requestAnimationFrame(() => scrollToSection('schedule', 'auto'));
      return;
    }

    setLineupOpen(true);
    setActiveTab('events');
    setHashSilently('#/events/lineup');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [scrollToSection, setHashSilently]);

  const handleScheduleNavigate = useCallback(
    (href, meta = null) => {
      const match = String(href || '').match(/^\/events\/([^/?#]+)/);
      const id = match ? decodeURIComponent(match[1]) : meta?.id;
      if (!id) return;
      openEvent(id, meta, 'schedule');
    },
    [openEvent]
  );

  const handleSelectTab = useCallback(
    (tabId) => {
      if (!tabId) return;
      setActiveTab(tabId);
      setLeverTriggerKey((k) => k + 1);
      setHashSilently('');

      if (isStandaloneView) {
        returnSourceRef.current = null;
        setScheduleEvent(null);
        setEventId(null);
        setLineupOpen(false);
        window.requestAnimationFrame(() => scrollToSection(tabId, 'auto'));
        return;
      }

      scrollToSection(tabId, 'smooth');
    },
    [isStandaloneView, scrollToSection, setHashSilently]
  );

  const renderSectionContent = (item) => {
    switch (item.id) {
      case 'home':
        return <IntroAnimation onComplete={handleIntroComplete} isStandaloneRoute={isStandaloneView} />;
      case 'events':
        return <EventsBillboard onSeeLineup={openEventsLineup} />;
      case 'themes':
        return <ThemeReveal activeSection={activeTab} />;
      case 'schedule':
        return <Schedule onNavigate={handleScheduleNavigate} />;
      case 'star-lineup':
        return <LastCoachGame inline />;
      case 'image':
        return <GalleryPage />;
      case 'about':
        return <Aboutus />;
      case 'team':
        return <MeetTheTeam />;
      default:
        return null;
    }
  };

  return (
    <>
      <CinemaHudControls
        isAudioMuted={isAudioMuted}
        beamsEnabled={beamsEnabled}
        onToggleAudio={toggleAudio}
        onToggleBeams={toggleBeams}
      />

      <Layout
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isLoading={!eventId && lineupOpen && eventsLoading}
        triggerKey={leverTriggerKey}
      >
        <div className="stage-page-slot">
          {eventId && (
            <EventDetailPage
              event={scheduleEvent}
              eventId={eventId}
              onBack={closeEventToLineup}
            />
          )}

          {!eventId && lineupOpen && (
            <div className="standalone-lineup-page">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '20px',
                }}
              >
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={closeEventsLineup}
                  style={{
                    background: 'rgba(20, 22, 28, 0.9)',
                    border: '1px solid rgba(212, 175, 55, 0.45)',
                    color: '#f3d08a',
                    padding: '8px 16px',
                    borderRadius: '999px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ← Back to Events
                </button>
              </div>
              <EventsPage
                onLoadingChange={setEventsLoading}
                onOpenEvent={(id, meta) => openEvent(id, meta, 'events-lineup')}
              />
            </div>
          )}

          <div
            className="stage-sections-stack"
            style={{
              display: isStandaloneView ? 'none' : 'flex',
              flexDirection: 'column',
              gap: '48px',
            }}
          >
            {orderedSections.map((item, index) => (
              <section
                key={item.id}
                id={`section-${item.id}`}
                data-section-id={item.id}
                ref={(el) => {
                  sectionRefs.current[item.id] = el;
                }}
                style={{ scrollMarginTop: '88px' }}
              >
                <SectionTitleBanner item={item} index={index} />
                {renderSectionContent(item)}
              </section>
            ))}
          </div>
        </div>
      </Layout>
    </>
  );
}

export default function App() {
  return (
    <CinemaControlsProvider>
      <GandhaarShell />
    </CinemaControlsProvider>
  );
}