import { useEffect, useMemo, useRef, useState } from 'react';
import Layout from './components/Layout';
import EventsPage from './pages/events/EventsPage';
import EventDetailPage from './pages/events/EventDetailPage';
import TheatreRevealPage from './pages/star-reveal/TheatreRevealPage';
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

  const [activeTab, setActiveTab] = useState('home');
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventId, setEventId] = useState(() => getEventIdFromHash());
  const [leverTriggerKey, setLeverTriggerKey] = useState(0);

  const sectionRefs = useRef({});
  const isProgrammaticScrollRef = useRef(false);
  const scrollUnlockTimerRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => setEventId(getEventIdFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!eventId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setActiveTab('home');
    }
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

  const openEvent = (id) => {
    const normalized = String(id);
    window.location.hash = `#/event/${encodeURIComponent(normalized)}`;
    setEventId(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closeEvent = () => {
    if (window.location.hash.startsWith('#/event/')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setEventId(null);
  };

  const scrollToSection = (tabId) => {
    const target = sectionRefs.current[tabId];
    if (!target) return;

    isProgrammaticScrollRef.current = true;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (scrollUnlockTimerRef.current) {
      window.clearTimeout(scrollUnlockTimerRef.current);
    }
    scrollUnlockTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 900);
  };

  const handleSelectTab = (tabId) => {
    if (!tabId) return;
    setActiveTab(tabId);
    setLeverTriggerKey((k) => k + 1);

    if (eventId) {
      closeEvent();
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
      case 'star-lineup':
        return <TheatreRevealPage />;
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
            <EventDetailPage eventId={eventId} onBack={closeEvent} />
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