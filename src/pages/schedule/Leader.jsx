import { useEffect } from "react";
import { createPortal } from "react-dom";

/** Cinematic film-gate shutter + 35mm filmstrip reveal when entering an event. Click or press any key to skip. */
export default function Leader({ title, act, venue, accent = "#f2b01e", onDone }) {
    useEffect(() => {
        const id = window.setTimeout(onDone, 940);
        return () => window.clearTimeout(id);
    }, [onDone]);

    useEffect(() => {
        const onKey = (ev) => {
            if (ev.key === "Escape" || ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
            }
            onDone();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onDone]);

    return createPortal(
        <div
            className="gt-leader"
            style={{ "--gt-gate-accent": accent }}
            onClick={onDone}
            role="status"
            aria-label={`Entering ${title}`}
        >
            <div className="gt-gate-backdrop" aria-hidden="true" />
            <div className="gt-gate-beam" aria-hidden="true" />
            <div className="gt-gate-grain" aria-hidden="true" />

            {/* Moving 35mm filmstrip sweep */}
            <div className="gt-filmstrip-pass" aria-hidden="true">
                <span className="gt-strip-sprockets" />
                <div className="gt-strip-frames">
                    <span className="gt-strip-frame" />
                    <span className="gt-strip-frame is-hero">
                        <b>24 FPS</b>
                    </span>
                    <span className="gt-strip-frame" />
                    <span className="gt-strip-frame" />
                </div>
                <span className="gt-strip-sprockets" />
            </div>

            {/* Vintage projector aperture title card */}
            <div className="gt-gate-card">
                <span className="gt-gate-corner tl" aria-hidden="true" />
                <span className="gt-gate-corner tr" aria-hidden="true" />
                <span className="gt-gate-corner bl" aria-hidden="true" />
                <span className="gt-gate-corner br" aria-hidden="true" />

                <span className="gt-gate-kicker">
                    {act ? `${act} · ` : ""}ADMIT ONE · NOW ENTERING
                </span>
                <strong className="gt-gate-title">{title}</strong>
                {venue && <span className="gt-gate-venue">{venue}</span>}
                <span className="gt-gate-bar" aria-hidden="true" />
                <small className="gt-gate-skip">Tap or press any key to skip</small>
            </div>

            {/* Mechanical cinema shutter exit */}
            <span className="gt-shutter gt-shutter-top" aria-hidden="true" />
            <span className="gt-shutter gt-shutter-bottom" aria-hidden="true" />
        </div>,
        document.body
    );
}
