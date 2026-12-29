import GalleryPage from './pages/gallery/GalleryPage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Layout from './components/Layout';
import EventsPage from './pages/events/EventsPage';
import EventDetailPage from './pages/events/EventDetailPage';
import Schedule from './pages/schedule/Schedule';
import ThemeReveal from './themes/cinema-projector/ThemeReveal';
import LastCoachGame from './reveals/last-coach/LastCoachGame';
import { CinemaHudControls } from './components/ProjectorBeamChoreo';
import { CinemaControlsProvider, useCinemaControls } from './pages/CinemaControlsContext';
import { NAV_ITEMS } from './assets/data/navItems';
import IntroAnimation from './pages/intro-animation/IntroAnimation';
const SECTION_ORDER = [
  'home',
  'events',
  'themes',
  'schedule',
  'star-lineup',
  'image-gallery',
  'about-us',
  'team',
];

function getEventIdFromHash() {
  const match = window.location.hash.match(/^#\/event\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getScheduleRouteMatch() {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return hash === '#/schedule' || hash === '#schedule' || path === '/schedule';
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

  const [activeTab, setActiveTab] = useState(() =>
    getScheduleRouteMatch() ? 'schedule' : 'home'
  );
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventId, setEventId] = useState(() => getEventIdFromHash());
  const [scheduleEvent, setScheduleEvent] = useState(null);
  const [leverTriggerKey, setLeverTriggerKey] = useState(0);

  const sectionRefs = useRef({});
  const returnSectionRef = useRef(null);
  const isProgrammaticScrollRef = useRef(false);
  const scrollUnlockTimerRef = useRef(null);

  const scrollToSection = useCallback((tabId, behavior = 'smooth') => {
    const target = sectionRefs.current[tabId];
    if (!target) return;

    isProgrammaticScrollRef.current = true;
    target.scrollIntoView({ behavior, block: 'start' });

    if (scrollUnlockTimerRef.current) {
      window.clearTimeout(scrollUnlockTimerRef.current);
    }
    scrollUnlockTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, behavior === 'auto' ? 200 : 900);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const nextEventId = getEventIdFromHash();
      setEventId(nextEventId);
      if (!nextEventId) {
        setScheduleEvent(null);
        if (getScheduleRouteMatch()) {
          setActiveTab('schedule');
          window.requestAnimationFrame(() => scrollToSection('schedule'));
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [scrollToSection]);

  useEffect(() => {
    if (eventId) return;
    if (getScheduleRouteMatch()) {
      window.requestAnimationFrame(() => scrollToSection('schedule', 'auto'));
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (eventId || orderedSections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        const topSectionId = visible[0]?.target?.dataset?.sectionId;
        if (topSectionId) {
          setActiveTab(topSectionId);
        }
      },
      { rootMargin: '-16% 0px -64% 0px', threshold: 0.05 }
    );

    orderedSections.forEach((item) => {
      const el = sectionRefs.current[item.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [eventId, orderedSections]);

  useEffect(() => {
    return () => {
      if (scrollUnlockTimerRef.current) {
        window.clearTimeout(scrollUnlockTimerRef.current);
      }
    };
  }, []);

  const openEvent = (id, meta = null, fromSection = null) => {
    const normalized = String(id);
    returnSectionRef.current = fromSection;
    setScheduleEvent(meta);
    window.location.hash = `#/event/${encodeURIComponent(normalized)}`;
    setEventId(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleScheduleNavigate = (href, meta = null) => {
    const match = String(href || '').match(/^\/events\/([^/?#]+)/);
    const id = match ? decodeURIComponent(match[1]) : meta?.id;
    if (!id) return;
    openEvent(id, meta, 'schedule');
  };

  const closeEvent = () => {
    const returnSection = returnSectionRef.current;
    returnSectionRef.current = null;
    setScheduleEvent(null);
    if (window.location.hash.startsWith('#/event/')) {
      const nextUrl =
        returnSection === 'schedule'
          ? `${window.location.pathname}${window.location.search}#/schedule`
          : window.location.pathname + window.location.search;
      window.history.pushState(null, '', nextUrl);
    }
    setEventId(null);
    if (returnSection) {
      setActiveTab(returnSection);
      window.requestAnimationFrame(() => scrollToSection(returnSection));
    }
  };

  const handleSelectTab = (tabId) => {
    if (!tabId) return;
    setActiveTab(tabId);
    setLeverTriggerKey((k) => k + 1);

    if (tabId === 'schedule') {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}#/schedule`
      );
    } else if (getScheduleRouteMatch() || window.location.hash.startsWith('#/event/')) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname === '/schedule' ? '/' : window.location.pathname}${window.location.search}`
      );
    }

    if (eventId) {
      returnSectionRef.current = null;
      setScheduleEvent(null);
      setEventId(null);
      window.requestAnimationFrame(() => scrollToSection(tabId));
      return;
    }

    scrollToSection(tabId);
  };

  const renderSectionContent = (item) => {
    switch (item.id) {
            case 'home':
        return <IntroAnimation />;
      case 'events':
        return (
          <EventsPage
            onLoadingChange={setEventsLoading}
            onOpenEvent={openEvent}
          />
        );
      case 'themes':
        return <ThemeReveal activeSection={activeTab} />;
      case 'schedule':
        return <Schedule onNavigate={handleScheduleNavigate} />;
      case 'star-lineup':
        return <LastCoachGame inline />;
      case 'image-gallery':
        return <GalleryPage />;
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
        isLoading={!eventId && eventsLoading}
        triggerKey={leverTriggerKey}
        beamsEnabled={beamsEnabled}
        isAudioMuted={isAudioMuted}
      >
        <div className="stage-page-slot">
          {eventId ? (
            <EventDetailPage
              event={scheduleEvent}
              eventId={eventId}
              onBack={closeEvent}
            />
          ) : (
            <div
              className="stage-sections-stack"
              style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}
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
          )}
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