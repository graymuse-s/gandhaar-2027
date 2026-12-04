import React, { useEffect, useState } from 'react';
import {
    fetchEventDetailById,
    parseRules,
    stripLabel,
} from '../../services/eventDetailsSheet';
import './EventDetailPage.css';

// Splits "Jui Khambe - 8379008..." or "Jui Khambe | 8379008..." into { name, contact }
function parseCoordinatorEntry(raw = '') {
    const cleaned = String(raw).trim();
    const dashMatch = cleaned.match(/^(.+?)\s+[-–—|]\s+(.+)$/);
    if (dashMatch) {
        return { name: dashMatch[1].trim(), contact: dashMatch[2].trim() };
    }
    return { name: cleaned, contact: '' };
}

export default function EventDetailPage({ event, chapter, onBack }) {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        setLoading(true);

        fetchEventDetailById(event?.id, {
            ...event,
            day: chapter?.dayLabel,
        }).then((data) => {
            if (active) {
                setDetail(data);
                setLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, [event, chapter]);

    if (loading) {
        return (
            <div className="cinema-detail-stage">
                <div className="cinema-loading">TUNING PROJECTOR REEL...</div>
            </div>
        );
    }

    if (!detail) {
        return (
            <div className="cinema-detail-stage">
                <button type="button" onClick={onBack} className="cinema-back-btn">
                    ← BACK TO REELS
                </button>
                <div className="cinema-lost-box">
                    <h2>SIGNAL LOST</h2>
                    <p>Transmission interrupted. Please return to the main events reel.</p>
                </div>
            </div>
        );
    }

    const coordinators = String(detail.coordinators || '')
        .split(/\||\r?\n/)
        .map((c) => c.trim())
        .filter(Boolean)
        .map(parseCoordinatorEntry);

    const ruleSections = parseRules(detail.rules);

    return (
        <div className="cinema-detail-stage">
            {/* Ambient Stage Spotlights */}
            <div className="spotlight-beam spotlight-left" />
            <div className="spotlight-beam spotlight-right" />

            {/* Top Navigation Bar */}
            <div className="cinema-top-bar">
                <button type="button" onClick={onBack} className="cinema-back-btn">
                    ← BACK TO EVENTS
                </button>
                <span className="cinema-reel-badge">
                    {chapter?.dayLabel || 'FEATURED REEL'} • {chapter?.filmCode || '35MM'}
                </span>
            </div>

            {/* Marquee Hero Section */}
            <header className="cinema-hero">
                <div className="hero-center">
                    <p className="hero-channel">
                        CHANNEL: {String(detail.eventCode || 'SPECIAL SCREENING').toUpperCase()}
                    </p>
                    <h1 className="marquee-neon-title">
                        {String(detail.title || '').toUpperCase()}
                    </h1>

                    {/* Perforated Ticket Tagline */}
                    <div className="ticket-tagline-strip">
                        <span className="ticket-stub-num">01097</span>
                        <span className="ticket-tagline-text">
                            {detail.tagline || 'LIGHTS. CAMERA. ACTION!'}
                        </span>
                        <span className="ticket-stub-num">01097</span>
                    </div>
                </div>

                {/* Illuminated Quote Sign */}
                {detail.quote && (
                    <aside className="marquee-quote-box">
                        <div className="quote-bulbs-top" aria-hidden="true" />
                        <p>{detail.quote}</p>
                    </aside>
                )}
            </header>

            {/* THE SHOWDOWN */}
            <section className="showdown-banner">
                {/* Clapperboard Prop */}
                <div className="prop-clapperboard" aria-hidden="true">
                    <div className="clapper-top">
                        <span className="clapper-hinge" />
                        <span className="clapper-stripes" />
                    </div>
                    <div className="clapper-board">
                        <span className="clapper-line" />
                        <span className="clapper-line" />
                        <span className="clapper-ticks" />
                    </div>
                </div>

                <h2>THE SHOWDOWN</h2>
                <p>{detail.description}</p>
                <div className="camera-decor" aria-hidden="true">🎥</div>
            </section>

            {/* TWO-COLUMN ROW: EVENT DETAILS + EVENT COORDINATORS */}
            <section className="specs-two-col">
                {/* Left Card: Warm Golden Ticket Style + Vintage Bell Clock */}
                <div className="ticket-details-card">
                    <div className="prop-bell-clock" aria-hidden="true">
                        <span className="clock-bell left-bell" />
                        <span className="clock-bell right-bell" />
                        <span className="clock-face">
                            <span className="clock-hand-hour" />
                            <span className="clock-hand-min" />
                            <span className="clock-center-dot" />
                        </span>
                    </div>

                    <div className="ticket-card-header">
                        <h3>EVENT DETAILS</h3>
                        <span className="mini-ticket-badge">🎟️ ADMIT ONE</span>
                    </div>

                    <div className="ticket-card-body">
                        <div className="ticket-row">
                            <span className="ticket-label">VENUE:</span>
                            <span>{stripLabel(detail.venue)}</span>
                        </div>
                        <div className="ticket-row">
                            <span className="ticket-label">DAY:</span>
                            <span>{detail.day || chapter?.dayLabel || 'TBA'}</span>
                        </div>
                        <div className="ticket-row">
                            <span className="ticket-label">DATE:</span>
                            <span>{detail.date}</span>
                        </div>
                        <div className="ticket-row">
                            <span className="ticket-label">TIME:</span>
                            <span>{detail.time}</span>
                        </div>
                        {detail.perClass && (
                            <div className="ticket-row">
                                <span className="ticket-label">PARTICIPATION:</span>
                                <span>{stripLabel(detail.perClass)}</span>
                            </div>
                        )}
                        {detail.teams && (
                            <div className="ticket-row">
                                <span className="ticket-label">TEAM SIZE:</span>
                                <span>{stripLabel(detail.teams)}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Card: Cast & Crew Call Board + Velvet Seats + Crossed Tickets */}
                <div className="coordinators-card">
                    <div className="coordinators-header-row">
                        <span className="crew-slate-tag">CALL SHEET • STAGE CREW</span>
                        <h3>EVENT COORDINATORS</h3>
                        <p className="cast-subtitle">Cast &amp; Crew</p>
                    </div>

                    <div className="coordinator-board-list">
                        {coordinators.map((person, idx) => (
                            <div className="coordinator-slate-row" key={idx}>
                                <span className="coordinator-take-badge">
                                    #{String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="coordinator-name">{person.name}</span>
                                {person.contact && (
                                    <span className="coordinator-contact">{person.contact}</span>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Velvet Cinema Seats & Crossed Tickets Accent */}
                    <div className="coordinators-theater-footer">
                        <div className="velvet-seats-row" aria-hidden="true">
                            <span className="velvet-seat" />
                            <span className="velvet-seat" />
                            <span className="velvet-seat" />
                            <span className="velvet-seat" />
                        </div>

                        <div className="crossed-tickets-prop" aria-hidden="true">
                            <div className="cinema-stub stub-red">
                                <span>TICKET</span>
                            </div>
                            <div className="cinema-stub stub-gold">
                                <span>TICKET</span>
                                <small>★ ★ ★ ★</small>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FULL-WIDTH PROGRAM REGULATIONS MARQUEE */}
            <section className="regulations-marquee-frame">
                <div className="marquee-bulbs-top" aria-hidden="true" />
                <div className="regulations-inner">
                    <h3 className="regulations-heading">PROGRAM REGULATIONS</h3>

                    <div className="regulations-scroll-body">
                        <div className="regulations-grid">
                            {ruleSections.map((sec, idx) => (
                                <div className="regulation-section-block" key={idx}>
                                    <h4>{sec.title}</h4>
                                    <ol>
                                        {sec.items.map((rule, rIdx) => (
                                            <li key={rIdx}>{rule}</li>
                                        ))}
                                    </ol>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="marquee-bulbs-bottom" aria-hidden="true" />
            </section>

            {/* REGISTER ACTION BAR */}
            <div className="cinema-register-bar">
                {detail.registerLink ? (
                    <a
                        href={detail.registerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cinema-register-btn"
                    >
                        🎟️ REGISTER FOR THIS SHOW
                    </a>
                ) : (
                    <button type="button" className="cinema-register-btn disabled" disabled>
                        REGISTRATION OPENING SOON
                    </button>
                )}
            </div>
        </div>
    );
}