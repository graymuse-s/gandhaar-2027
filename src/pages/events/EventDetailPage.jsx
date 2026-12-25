import React, { useEffect, useState } from 'react';
import {
    CalendarDays,
    Camera,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    CirclePlay,
    Clapperboard,
    Clock3,
    Film,
    MapPin,
    Star,
    Ticket,
    Users,
} from 'lucide-react';
import {
    fetchEventDetailById,
    parseRules,
    stripLabel,
} from '../../services/eventDetailsSheet';
import './EventDetailPage.css';

function OrnateFrame({ children, className = '', id }) {
    return (
        <div className={`showdown-frame ${className}`} id={id}>
            <span className="showdown-corner showdown-corner-tl" />
            <span className="showdown-corner showdown-corner-tr" />
            <span className="showdown-corner showdown-corner-bl" />
            <span className="showdown-corner showdown-corner-br" />
            {children}
        </div>
    );
}

export default function EventDetailPage({ event, eventId, chapter, onBack }) {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [openSections, setOpenSections] = useState({ 0: true });

    const resolvedEventId = event?.id ?? eventId;

    useEffect(() => {
        let active = true;
        setLoading(true);
        setOpenSections({ 0: true });

        fetchEventDetailById(resolvedEventId, {
            ...event,
            day: event?.day || chapter?.dayLabel,
        }).then((data) => {
            if (active) {
                setDetail(data);
                setLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, [event, resolvedEventId, chapter]);

    if (loading) {
        return (
            <main className="showdown-page" style={{ padding: '96px 24px', textAlign: 'center' }}>
                <div className="showdown-kicker">TUNING PROJECTOR REEL...</div>
            </main>
        );
    }

    if (!detail) {
        return (
            <main className="showdown-page" style={{ padding: '72px 24px', textAlign: 'center' }}>
                <button type="button" onClick={onBack} className="showdown-back-btn">
                    <ChevronLeft size={16} /> Back to lineup
                </button>
                <h2 style={{ marginTop: 20 }}>SIGNAL LOST</h2>
                <p>Transmission interrupted. Please return to the main events reel.</p>
            </main>
        );
    }

    const ruleSections = parseRules(detail.rules);
    const heroImage = detail.image || event?.image || '';
    const sceneCode = String(detail.id || event?.id || '001').padStart(3, '0');
    const titleText = String(detail.title || event?.title || 'Event Title To Be Declared').toUpperCase();
    const coordinators = String(detail.coordinators || '')
        .split(/\r?\n|\s*\|\s*/)
        .map((line) => line.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean);

    const allOpen =
        ruleSections.length > 0 && ruleSections.every((_, idx) => Boolean(openSections[idx]));

    const toggleSection = (idx) => {
        setOpenSections((prev) => ({ ...prev, [idx]: !prev[idx] }));
    };

    const toggleAllSections = () => {
        if (allOpen) {
            setOpenSections({});
            return;
        }
        const next = {};
        ruleSections.forEach((_, idx) => {
            next[idx] = true;
        });
        setOpenSections(next);
    };

    return (
        <main className="showdown-page">
            <div className="showdown-spotlight showdown-spotlight-left" />
            <div className="showdown-spotlight showdown-spotlight-right" />
            <div className="showdown-grain" />

            <header className="showdown-topbar">
                <div className="showdown-brand">
                    <span className="showdown-brand-mark">
                        <Film size={18} strokeWidth={1.6} />
                    </span>
                    <div className="showdown-brand-meta">
                        <span>{detail.eventCode || 'GANDHAAR 2027'}</span>
                        <small>SCENE {sceneCode} • 24 FPS • NOW SCREENING</small>
                    </div>
                </div>

                <button type="button" onClick={onBack} className="showdown-back-btn">
                    <ChevronLeft size={16} /> Back to lineup
                </button>
            </header>

            <section className="showdown-artboard">
                <div className="showdown-artboard-line showdown-line-top" />
                <div className="showdown-artboard-line showdown-line-bottom" />
                <div className="showdown-artboard-diamond" />

                {/* Filmstrip wraps BOTH Event Name + Image */}
                <OrnateFrame className="showdown-hero-filmstrip">
                    <div className="showdown-perfs showdown-perfs-top" aria-hidden="true" />
                    <div className="showdown-hero-inner-grid">
                        <div className="showdown-hero-copy">
                            <div className="showdown-reel-watermark" aria-hidden="true" />
                            <div className="showdown-hero-text">
                                <div className="showdown-kicker">
                                    <Clapperboard size={15} /> SCENE {sceneCode} • {detail.day || chapter?.dayLabel || 'TBA'}
                                </div>
                                <div className="showdown-rule">
                                    <span />
                                    <Star size={13} fill="currentColor" />
                                    <span />
                                </div>
                                <h1 className="showdown-title">
                                    <span>{detail.eventCode || 'FEATURED SCREENING'}</span>
                                    {titleText}
                                </h1>
                                <p className="showdown-tagline">{detail.tagline || 'LIGHTS. CAMERA. ACTION!'}</p>
                                <div className="showdown-stamp">
                                    <span>REEL</span>
                                    <strong>{sceneCode}</strong>
                                    <small>24 FPS</small>
                                </div>
                            </div>
                        </div>

                        <div className="showdown-hero-media">
                            <div className="showdown-media-wrap">
                                {heroImage && <img src={heroImage} alt={titleText} />}
                                <div className="showdown-vignette" />
                                <div className="showdown-media-label">
                                    <CirclePlay size={14} /> FRAME / {sceneCode}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="showdown-perfs showdown-perfs-bottom" aria-hidden="true" />
                </OrnateFrame>

                {/* Premise / Synopsis */}
                <OrnateFrame className="showdown-intro">
                    <div className="showdown-bulb-row" aria-hidden="true" />
                    <div className="showdown-section-kicker">
                        <span />
                        <Star size={12} fill="currentColor" />
                        <span>THE PREMISE</span>
                        <Star size={12} fill="currentColor" />
                        <span />
                    </div>
                    <h2>THE SHOWDOWN</h2>
                    <p>{detail.description}</p>
                </OrnateFrame>

                {/* LEFT: Event Coordinators | RIGHT: Red Curtain Event Details */}
                <section className="showdown-grid">
                    <OrnateFrame className="showdown-coordinators-left">
                        <div className="showdown-eyebrow">
                            <Camera size={15} /> BEHIND THE SCENES
                        </div>
                        <h3>
                            EVENT <strong>COORDINATORS</strong>
                        </h3>
                        <div className="showdown-gold-rule" />
                        <ul className="showdown-coord-list">
                            {coordinators.length > 0 ? (
                                coordinators.map((person, idx) => (
                                    <li key={idx}>
                                        <span className="coord-idx">{String(idx + 1).padStart(2, '0')}</span>
                                        <span>{person}</span>
                                    </li>
                                ))
                            ) : (
                                <li>
                                    <span className="coord-idx">--</span>
                                    <span>Coordinators to be declared soon.</span>
                                </li>
                            )}
                        </ul>
                        <div className="showdown-coord-badges">
                            <span><Users size={16} /></span>
                            <span><Camera size={16} /></span>
                            <span><Film size={16} /></span>
                        </div>
                    </OrnateFrame>

                    <OrnateFrame className="showdown-details-curtain">
                        <div className="showdown-curtain showdown-curtain-left" />
                        <div className="showdown-curtain showdown-curtain-right" />
                        <div className="showdown-details-content">
                            <div className="showdown-eyebrow">
                                <MapPin size={15} /> PRODUCTION DETAILS
                            </div>
                            <h3>
                                EVENT <strong>DETAILS</strong>
                            </h3>
                            <div className="showdown-gold-rule" />
                            <div className="showdown-detail-grid">
                                <div className="showdown-detail-item">
                                    <MapPin size={19} />
                                    <div>
                                        <span className="detail-label">Venue</span>
                                        <span className="detail-value">{stripLabel(detail.venue) || 'TBA'}</span>
                                    </div>
                                </div>
                                <div className="showdown-detail-item">
                                    <CalendarDays size={19} />
                                    <div>
                                        <span className="detail-label">Date</span>
                                        <span className="detail-value">
                                            {detail.date || 'TBA'} ({detail.day || 'TBA'})
                                        </span>
                                    </div>
                                </div>
                                <div className="showdown-detail-item">
                                    <Clock3 size={19} />
                                    <div>
                                        <span className="detail-label">Time</span>
                                        <span className="detail-value">{detail.time || 'TBA'}</span>
                                    </div>
                                </div>
                                <div className="showdown-detail-item">
                                    <Users size={19} />
                                    <div>
                                        <span className="detail-label">Team Size</span>
                                        <span className="detail-value">{stripLabel(detail.teamSize) || 'TBA'}</span>
                                    </div>
                                </div>
                                <div className="showdown-detail-item full-span">
                                    <Star size={18} />
                                    <div>
                                        <span className="detail-label">Participation</span>
                                        <span className="detail-value">
                                            {stripLabel(detail.participation) || 'To Be Declared'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </OrnateFrame>
                </section>

                {/* Accordion Program Regulations */}
                <OrnateFrame className="showdown-rules">
                    <div className="showdown-rules-header">
                        <div>
                            <div className="showdown-section-kicker" style={{ justifyContent: 'flex-start' }}>
                                <span style={{ width: 26 }} />
                                <Star size={12} fill="currentColor" />
                                <span />

                            </div>
                            <h2>PROGRAM REGULATIONS</h2>

                        </div>

                        {ruleSections.length > 1 && (
                            <button
                                type="button"
                                className="showdown-toggle-all-btn"
                                onClick={toggleAllSections}
                            >
                                {allOpen ? 'Collapse All ▲' : 'Expand All ▼'}
                            </button>
                        )}
                    </div>

                    <div className="showdown-accordion-list">
                        {ruleSections.map((section, sIdx) => {
                            const isOpen = Boolean(openSections[sIdx]);
                            return (
                                <div
                                    className={`showdown-accordion-item ${isOpen ? 'is-open' : ''}`}
                                    key={`${section.title}-${sIdx}`}
                                >
                                    <button
                                        type="button"
                                        className="showdown-accordion-trigger"
                                        onClick={() => toggleSection(sIdx)}
                                        aria-expanded={isOpen}
                                    >
                                        <span className="showdown-acc-num">
                                            {String(sIdx + 1).padStart(2, '0')}
                                        </span>
                                        <span className="showdown-acc-title">{section.title}</span>
                                        <span className="showdown-acc-arrow">
                                            {isOpen ? <ChevronDown size={22} /> : <ChevronRight size={22} />}
                                        </span>
                                    </button>

                                    {isOpen && (
                                        <ol className="showdown-acc-body">
                                            {section.items.map((rule, rIdx) => (
                                                <li key={rIdx}>
                                                    <span className="subrule-num">
                                                        {sIdx + 1}.{rIdx + 1}
                                                    </span>
                                                    <span>{rule}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </OrnateFrame>

                <div className="showdown-marquee-strip" aria-hidden="true">
                    <div className="showdown-bulb-row" />
                    <span>✦ LIGHTS • CAMERA • ACTION • GANDHAAR &apos;27 ✦</span>
                    <div className="showdown-bulb-row" />
                </div>
            </section>

            <footer className="showdown-footer">
                <div className="showdown-footer-note">
                    <CirclePlay size={16} />
                    <span>CREATE. CAPTURE. CONQUER.</span>
                </div>

                {detail.registerLink ? (
                    <a
                        className="showdown-cta-btn"
                        href={detail.registerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Ticket size={18} /> Register <ChevronRight size={16} />
                    </a>
                ) : (
                    <span className="showdown-cta-btn disabled" aria-disabled="true">
                        <Ticket size={18} /> Registration Opening Soon
                    </span>
                )}
            </footer>
        </main>
    );
}