import { Flashlight, Lightbulb, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@fontsource/rozha-one";
import "@fontsource/courier-prime/400.css";
import "@fontsource/courier-prime/700.css";
import "@fontsource/archivo-narrow/500.css";
import "@fontsource/archivo-narrow/700.css";
import "./Schedule.css";
import Leader from "./Leader.jsx";
import Ticket from "./Ticket.jsx";
import { loadScheduleData } from "./scheduleData.js";
import { format12h, readNow, statusOf, todayIST } from "./time.js";

const STORE_KEY = "gandhaar-schedule-view";
const EMPTY_LIST = [];
const DEFAULT_CATEGORIES = ["All"];

/** Remember day + category so "Back" from an event page returns to the same place. */
function loadView() {
    try {
        return JSON.parse(sessionStorage.getItem(STORE_KEY)) || {};
    } catch {
        return {};
    }
}

/**
 * onNavigate (optional): pass your router's navigate function, e.g. onNavigate={navigate}.
 * Without it, the browser does a normal page load to the event URL.
 */
export default function Schedule({ onNavigate }) {
    const [now, setNow] = useState(readNow);
    const [schedule, setSchedule] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const DAYS = schedule?.DAYS || EMPTY_LIST;
    const CATEGORIES = schedule?.CATEGORIES || DEFAULT_CATEGORIES;
    const EVENTS = schedule?.EVENTS || EMPTY_LIST;
    const FEST_NAME = schedule?.FEST_NAME || "Gandhaar";
    const [dayKey, setDayKey] = useState(() => loadView().day || "");
    const [category, setCategory] = useState(() => loadView().category || "All");
    const [query, setQuery] = useState("");
    const [opening, setOpening] = useState(null);
    const [showGate, setShowGate] = useState(false);
    const [lightsOff, setLightsOff] = useState(false);
    const rootRef = useRef(null);
    const gateTimerRef = useRef(null);

    const activeDayKey = DAYS.length
        ? (DAYS.some((d) => d.key === dayKey)
            ? dayKey
            : (DAYS.find((d) => d.date === todayIST(now)) || DAYS[0]).key)
        : dayKey;
    const activeCategory = CATEGORIES.includes(category) ? category : "All";

    const day = DAYS.find((d) => d.key === activeDayKey);
    const searching = query.trim().length > 0;

    useEffect(() => {
        let active = true;
        loadScheduleData()
            .then((data) => {
                if (!active) return;
                setLoadError("");
                setSchedule(data);
            })
            .catch((error) => { if (active) setLoadError(error.message || "Unable to load the schedule."); });
        return () => { active = false; };
    }, [reloadKey]);

    useEffect(() => {
        const id = setInterval(() => setNow(readNow()), 30000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        try {
            sessionStorage.setItem(STORE_KEY, JSON.stringify({ day: activeDayKey, category: activeCategory }));
        } catch {
            /* storage blocked: nothing to do */
        }
    }, [activeDayKey, activeCategory]);

    // If the visitor returns with the browser Back button, clear the transition
    useEffect(() => {
        const reset = () => {
            if (gateTimerRef.current) window.clearTimeout(gateTimerRef.current);
            setOpening(null);
            setShowGate(false);
        };
        window.addEventListener("pageshow", reset);
        return () => {
            window.removeEventListener("pageshow", reset);
            if (gateTimerRef.current) window.clearTimeout(gateTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!lightsOff) return;
        const esc = (ev) => ev.key === "Escape" && setLightsOff(false);
        window.addEventListener("keydown", esc);
        return () => window.removeEventListener("keydown", esc);
    }, [lightsOff]);

    const moveTorch = (ev) => {
        if (!lightsOff) return;
        const box = rootRef.current.getBoundingClientRect();
        rootRef.current.style.setProperty("--x", `${ev.clientX - box.left}px`);
        rootRef.current.style.setProperty("--y", `${ev.clientY - box.top}px`);
    };

    const toggleLights = (ev) => {
        const box = rootRef.current.getBoundingClientRect();
        rootRef.current.style.setProperty("--x", `${ev.clientX - box.left}px`);
        rootRef.current.style.setProperty("--y", `${ev.clientY - box.top + 160}px`);
        setLightsOff((v) => !v);
    };

    const events = useMemo(() => {
        const q = query.trim().toLowerCase();
        return EVENTS.filter((ev) => (q ? `${ev.title} ${ev.venue}`.toLowerCase().includes(q) : ev.day === activeDayKey))
            .filter((ev) => activeCategory === "All" || ev.category === activeCategory)
            .sort((a, b) => a.day.localeCompare(b.day) || (a.start || "99").localeCompare(b.start || "99"));
    }, [activeDayKey, activeCategory, query, EVENTS]);

    // "Up next" = the earliest start still ahead, only on the fest day itself
    const nextStart = useMemo(
        () =>
            EVENTS.filter((ev) => {
                const d = DAYS.find((x) => x.key === ev.day);
                return d && d.date === todayIST(now) && statusOf(ev, d.date, now) === "upcoming";
            })
                .map((ev) => `${ev.day} ${ev.start}`)
                .sort()[0],
        [now, DAYS, EVENTS]
    );

    const buildEventMeta = (event) => {
        const d = DAYS.find((x) => x.key === event.day);
        const formattedDate = d?.date
            ? new Date(`${d.date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
              })
            : "";
        return {
            id: event.id,
            title: event.title,
            category: event.category,
            venue: event.venue,
            date: formattedDate,
            day: d?.name || "",
            time: event.start
                ? `${format12h(event.start)}${event.end ? ` – ${format12h(event.end)}` : ""}`
                : "Time TBA",
        };
    };

    const finish = useCallback(() => {
        if (!opening) return;
        if (gateTimerRef.current) window.clearTimeout(gateTimerRef.current);
        const target = opening;
        setShowGate(false);
        setOpening(null);
        if (onNavigate) onNavigate(target.href, target.meta);
        else window.location.assign(target.href);
    }, [opening, onNavigate]);

    const openTicket = (event, href, options = {}) => {
        const meta = buildEventMeta(event);
        const d = DAYS.find((x) => x.key === event.day);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            if (onNavigate) onNavigate(href, meta);
            else window.location.assign(href);
            return;
        }
        if (gateTimerRef.current) window.clearTimeout(gateTimerRef.current);
        setOpening({
            id: event.id,
            title: event.title,
            act: d?.act || "",
            venue: event.venue || "",
            accent: d?.accent || "#f2b01e",
            href,
            meta,
        });
        // Give the physical stub tear a crisp beat before the film gate dims in.
        gateTimerRef.current = window.setTimeout(
            () => setShowGate(true),
            options.fromTear ? 90 : 180
        );
    };

    return (
        <section
            ref={rootRef}
            className={`gt${lightsOff ? " gt-dark" : ""}`}
            style={{ "--accent": day?.accent || "#e4572e" }}
            onPointerMove={moveTorch}
            onPointerDown={moveTorch}
        >
            <button type="button" className="gt-lights" onClick={toggleLights} aria-pressed={lightsOff}>
                {lightsOff ? <Lightbulb size={16} /> : <Flashlight size={16} />}
                {lightsOff ? "Lights on" : "Lights off"}
            </button>

            <header className="gt-marquee">
                <p className="gt-hindi" lang="hi">गंधार टॉकीज़</p>
                <h2 className="gt-name">{FEST_NAME} Talkies</h2>
                <p className="gt-sub">Three days. Three acts. One blockbuster.</p>
            </header>

            <nav className="gt-days" aria-label="Choose a day">
                {DAYS.map((d, i) => {
                    const active = !searching && d.key === activeDayKey;
                    const date = new Date(`${d.date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        timeZone: "Asia/Kolkata",
                    });
                    return (
                        <button
                            type="button"
                            key={d.key}
                            className={`gt-clap${active ? " is-active" : ""}`}
                            style={{ "--accent": d.accent }}
                            aria-pressed={active}
                            onClick={() => {
                                setDayKey(d.key);
                                setQuery("");
                            }}
                        >
                            <span className="gt-arm" aria-hidden="true" />
                            <span className="gt-slate">
                                <small>Scene {i + 1} · {date}</small>
                                <strong>{d.name}</strong>
                            </span>
                        </button>
                    );
                })}
            </nav>

            {loadError ? (
                <div className="gt-empty" role="alert">
                    <strong>Schedule unavailable</strong>
                    <p>{loadError}</p>
                    <button type="button" onClick={() => { setLoadError(""); setReloadKey((v) => v + 1); }}>Try again</button>
                </div>
            ) : !schedule ? (
                <div className="gt-empty" role="status"><strong>Loading the schedule…</strong><p>Getting the latest showtimes from Gandhaar.</p></div>
            ) : (
            <>
            <p className="gt-line">{searching ? "Searching all days" : (day?.line || "The show is about to begin.")}</p>

            <div className="gt-tools">
                <div className="gt-cats" role="group" aria-label="Filter by category">
                    {CATEGORIES.map((c) => (
                        <button type="button" key={c} aria-pressed={c === activeCategory} onClick={() => setCategory(c)}>
                            {c}
                        </button>
                    ))}
                </div>
                <label className="gt-search">
                    <Search size={16} aria-hidden="true" />
                    <input
                        type="search"
                        value={query}
                        onChange={(ev) => setQuery(ev.target.value)}
                        placeholder="Find an event or venue"
                        aria-label="Find an event or venue"
                    />
                </label>
            </div>

            {events.length === 0 ? (
                <div className="gt-empty">
                    <strong>Picture abhi baaki hai</strong>
                    <p>Nothing matches here yet. Try another day or category.</p>
                </div>
            ) : (
                <ol className="gt-list" key={`${activeDayKey}-${activeCategory}`}>
                    {events.map((ev, i) => {
                        const d = DAYS.find((x) => x.key === ev.day);
                        if (!d) return null;
                        let status = statusOf(ev, d.date, now);
                        if (status === "upcoming" && `${ev.day} ${ev.start}` === nextStart) status = "next";
                        return (
                            <Ticket
                                key={ev.id}
                                event={ev}
                                day={d}
                                status={status}
                                index={i}
                                torn={opening?.id === ev.id}
                                onOpen={openTicket}
                            />
                        );
                    })}
                </ol>
            )}

            <p className="gt-end">The End? Not yet.</p>

            {lightsOff && <div className="gt-torch" aria-hidden="true" />}
            {opening && showGate && (
                <Leader
                    title={opening.title}
                    act={opening.act}
                    venue={opening.venue}
                    accent={opening.accent}
                    onDone={finish}
                />
            )}
            </>
            )}
        </section>
    );
}
