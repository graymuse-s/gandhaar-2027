import { MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { eventHref } from "./scheduleData.js";
import { format12h } from "./time.js";

const STAMPS = { live: "Now showing", over: "Show over", next: "Up next" };
const TEAR_THRESHOLD_MOUSE = 68;
const TEAR_THRESHOLD_TOUCH = 52;
const DRAG_ENGAGE_PX = 8;

export default function Ticket({ event, day, status, index, torn, onOpen }) {
    const href = eventHref(event.id);
    const ticketRef = useRef(null);
    const dragRef = useRef(null);
    const suppressClickRef = useRef(false);
    const [dragging, setDragging] = useState(false);
    const [snapping, setSnapping] = useState(false);
    const [armed, setArmed] = useState(false);

    const setPullVars = (dx, progress) => {
        const el = ticketRef.current;
        if (!el) return;
        const clamped = Math.max(0, Math.min(dx, 148));
        const rot = (clamped / 148) * 14;
        const counter = Math.min(clamped * 0.045, 5);
        el.style.setProperty("--pull-x", `${clamped.toFixed(1)}px`);
        el.style.setProperty("--pull-rot", `${rot.toFixed(2)}deg`);
        el.style.setProperty("--pull-main-x", `${(-counter).toFixed(1)}px`);
        el.style.setProperty("--pull-p", progress.toFixed(3));
        el.style.setProperty("--tear-gap", `${Math.max(0, clamped - 2).toFixed(1)}px`);
    };

    const resetPullVars = () => {
        const el = ticketRef.current;
        if (!el) return;
        el.style.removeProperty("--pull-x");
        el.style.removeProperty("--pull-rot");
        el.style.removeProperty("--pull-main-x");
        el.style.removeProperty("--pull-p");
        el.style.removeProperty("--tear-gap");
    };

    const handleStubPointerDown = (ev) => {
        if (torn) return;
        if (ev.pointerType === "mouse" && ev.button !== 0) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        dragRef.current = {
            pointerId: ev.pointerId,
            pointerType: ev.pointerType,
            startX: ev.clientX,
            startY: ev.clientY,
            engaged: false,
            dx: 0,
            threshold: ev.pointerType === "touch" ? TEAR_THRESHOLD_TOUCH : TEAR_THRESHOLD_MOUSE,
        };
        setSnapping(false);
        setArmed(false);
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
    };

    const handleStubPointerMove = (ev) => {
        const d = dragRef.current;
        if (!d || d.pointerId !== ev.pointerId) return;

        const rawDx = ev.clientX - d.startX;
        const rawDy = ev.clientY - d.startY;

        if (!d.engaged) {
            if (Math.abs(rawDy) > Math.abs(rawDx) && Math.abs(rawDy) > DRAG_ENGAGE_PX) {
                // Vertical scroll gesture on touch; abort tear tracking.
                dragRef.current = null;
                return;
            }
            if (rawDx > DRAG_ENGAGE_PX && rawDx > Math.abs(rawDy) * 1.15) {
                d.engaged = true;
                setDragging(true);
            } else {
                return;
            }
        }

        ev.preventDefault();
        // Gentle resistance past threshold so the tear feels tactile.
        const resistance =
            rawDx <= d.threshold ? rawDx : d.threshold + (rawDx - d.threshold) * 0.42;
        d.dx = Math.max(0, resistance);
        const progress = Math.min(1, d.dx / d.threshold);
        setPullVars(d.dx, progress);
        setArmed(progress >= 1);
    };

    const finishDrag = (ev, cancelled = false) => {
        const d = dragRef.current;
        if (!d || d.pointerId !== ev.pointerId) return;
        dragRef.current = null;

        if (ev.currentTarget.hasPointerCapture?.(ev.pointerId)) {
            ev.currentTarget.releasePointerCapture(ev.pointerId);
        }

        if (!d.engaged) {
            setDragging(false);
            setArmed(false);
            return;
        }

        suppressClickRef.current = true;
        window.setTimeout(() => {
            suppressClickRef.current = false;
        }, 250);

        setDragging(false);
        setArmed(false);

        if (!cancelled && d.dx >= d.threshold) {
            onOpen(event, href, { fromTear: true });
            return;
        }

        setSnapping(true);
        resetPullVars();
        window.setTimeout(() => setSnapping(false), 320);
    };

    const handleClick = (ev) => {
        // Let Ctrl/Cmd/Shift clicks open a new tab as usual
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        ev.preventDefault();
        if (suppressClickRef.current || torn) return;
        onOpen(event, href, { fromTear: false });
    };

    const classes = [
        "gt-ticket",
        `is-${status}`,
        torn ? "is-torn" : "",
        dragging ? "is-dragging" : "",
        snapping ? "is-snapping" : "",
        armed ? "is-armed" : "",
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <li style={{ "--i": index, "--accent": day.accent }}>
            <a
                ref={ticketRef}
                className={classes}
                href={href}
                onClick={handleClick}
                draggable={false}
            >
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
                        <span className="gt-title-row">
                            <span className="gt-title">{event.title}</span>
                            {STAMPS[status] && (
                                <span className={`gt-stamp gt-stamp-${status}`}>{STAMPS[status]}</span>
                            )}
                        </span>
                        <span className="gt-meta-row">
                            <span className="gt-venue">
                                <MapPin size={12} aria-hidden="true" />
                                {event.venue || "Venue TBA"}
                            </span>
                            {event.category && (
                                <>
                                    <span className="gt-meta-dot" aria-hidden="true">•</span>
                                    <span className="gt-cat">{event.category}</span>
                                </>
                            )}
                        </span>
                    </span>
                </span>

                <span className="gt-perf-seam" aria-hidden="true">
                    <span className="gt-perf-meter" />
                </span>

                <span
                    className="gt-stub"
                    onPointerDown={handleStubPointerDown}
                    onPointerMove={handleStubPointerMove}
                    onPointerUp={(ev) => finishDrag(ev, false)}
                    onPointerCancel={(ev) => finishDrag(ev, true)}
                >
                    <span className="gt-pull-hint" aria-hidden="true">
                        {armed ? "RELEASE!" : "PULL TO ENTER →"}
                    </span>
                    <span className="gt-admit">Admit one</span>
                    <span className="gt-seat">
                        {day.act} · No. {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="gt-cta">Open</span>
                </span>
            </a>
        </li>
    );
}
