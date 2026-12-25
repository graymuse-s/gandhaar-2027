import { MapPin } from "lucide-react";
import { eventHref } from "./scheduleData.js";
import { format12h } from "./time.js";

const STAMPS = { live: "Now showing", over: "Show over", next: "Up next" };

export default function Ticket({ event, day, status, index, torn, onOpen }) {
    const href = eventHref(event.id);

    const handleClick = (ev) => {
        // Let Ctrl/Cmd/Shift clicks open a new tab as usual
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        ev.preventDefault();
        onOpen(event, href);
    };

    return (
        <li style={{ "--i": index, "--accent": day.accent }}>
            <a className={`gt-ticket is-${status}${torn ? " is-torn" : ""}`} href={href} onClick={handleClick}>
                <span className="gt-main">
                    <span className="gt-time">
                        {event.start ? (
                            <>
                                <b>{format12h(event.start)}</b>
                                <span>to {format12h(event.end)}</span>
                            </>
                        ) : (
                            <b>Time TBA</b>
                        )}
                    </span>
                    <span className="gt-info">
                        {STAMPS[status] && <span className={`gt-stamp gt-stamp-${status}`}>{STAMPS[status]}</span>}
                        <span className="gt-title">{event.title}</span>
                        <span className="gt-venue">
                            <MapPin size={14} aria-hidden="true" />
                            {event.venue || "Venue TBA"}
                        </span>
                        <span className="gt-cat">{event.category}</span>
                    </span>
                </span>
                <span className="gt-stub">
                    <span className="gt-admit">Admit one</span>
                    <span className="gt-seat">
                        {day.act}
                        <br />
                        No. {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="gt-cta">Open</span>
                </span>
            </a>
        </li>
    );
}
