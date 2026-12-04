import React, { useState } from 'react';
import Layout from './components/Layout';
import EventsPage from './pages/events/EventsPage';

function PlaceholderSection({ title, description }) {
  return (
    <div
      style={{
        background: 'rgba(20, 22, 28, 0.75)',
        border: '1px solid rgba(255, 190, 85, 0.25)',
        borderRadius: '12px',
        padding: '36px',
        maxWidth: '720px',
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          color: '#ffbe55',
          marginBottom: '10px',
        }}
      >
        {title}
      </h2>
      <p style={{ color: '#cbd5e1', lineHeight: 1.6 }}>{description}</p>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('events');
  const [eventsLoading, setEventsLoading] = useState(false);

  const handleSelectTab = (tabId) => {
    if (tabId !== 'events') {
      setEventsLoading(false);
    }
    setActiveTab(tabId);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'events':
        return <EventsPage onLoadingChange={setEventsLoading} />;
      case 'home':
        return (
          <PlaceholderSection
            title="Welcome to Gandhaar 2027: The Cinema Chronicles"
            description="Four days. Four cinematic worlds. Countless stories."
          />
        );
      case 'themes':
        return (
          <PlaceholderSection
            title="The Four Chapters"
            description="Day 1: Re:wind, Replay! • Day 2: Hocus Pocus • Day 3: Housefull Hungama • Day 4: The Royal Gupshap."
          />
        );
      default:
        return (
          <PlaceholderSection
            title={activeTab.replace('-', ' ').toUpperCase()}
            description="Aligned inside the shared projector stage layout."
          />
        );
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      isLoading={activeTab === 'events' && eventsLoading}
    >
      {renderPage()}
    </Layout>
  );
}