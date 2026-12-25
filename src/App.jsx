import { useEffect, useState } from 'react';
import Layout from './components/Layout';
import EventsPage from './pages/events/EventsPage';
import EventDetailPage from './pages/events/EventDetailPage';
import TheatreRevealPage from './pages/star-reveal/TheatreRevealPage';
import { NAV_ITEMS } from './assets/data/navItems';

const SECTIONS = Array.isArray(NAV_ITEMS) ? NAV_ITEMS : [];
const DEFAULT_TAB = SECTIONS.find((item) => item.id === 'events')?.id || SECTIONS[0]?.id || 'events';

function getEventIdFromHash() {
  const match = window.location.hash.match(/^#\/event\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState(DEFAULT_TAB);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventId, setEventId] = useState(() => getEventIdFromHash());

  useEffect(() => {
    const onHashChange = () => setEventId(getEventIdFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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

  const handleSelectTab = (tabId) => {
    if (!tabId) return;
    if (tabId !== 'events') setEventsLoading(false);
    closeEvent();
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderActivePage = () => {
    if (eventId) {
      return <EventDetailPage eventId={eventId} onBack={closeEvent} />;
    }

    switch (activeTab) {
      case 'events':
        return (
          <EventsPage
            onLoadingChange={setEventsLoading}
            onOpenEvent={openEvent}
          />
        );
      case 'star-lineup':
        return <TheatreRevealPage />;

      default: {
        const matched = SECTIONS.find((item) => item.id === activeTab);
        return (
          <div className="p-8">
            <h2>{matched?.pageTitle || 'Gandhaar 2027'}</h2>
          </div>
        );
      }
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      isLoading={!eventId && activeTab === 'events' && eventsLoading}
    >
      <div className="stage-page-slot">{renderActivePage()}</div>
    </Layout>
  );
}