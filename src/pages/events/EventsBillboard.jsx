import { useState } from 'react';
import './EventsBillboard.css';

const BACKDROP_SRC = '/assets/events-stage-backdrop.png';

export default function EventsBillboard({ onSeeLineup }) {
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <section
            className={`eb-premiere-billboard${imgFailed ? ' eb-premiere-billboard--fallback' : ''}`}
            aria-label="Gandhaar 2027 Events Marquee"
        >
            <div className="eb-backdrop-wrapper" aria-hidden="true">
                {!imgFailed && (
                    <img
                        src={BACKDROP_SRC}
                        alt=""
                        className="eb-backdrop-img"
                        loading="eager"
                        decoding="async"
                        onError={() => setImgFailed(true)}
                    />
                )}
            </div>

            <div className="eb-overlay-content">
                <p className="eb-kicker-text">NO SPOILERS, JUST THE LINEUP</p>

                <h3 className="eb-main-heading">
                    <span className="eb-heading-gold">GRAB YOUR POPCORN.</span>
                    <span className="eb-heading-white">SEE WHAT&apos;S PLAYING.</span>
                </h3>

                <p className="eb-description-text">
                    Skip the rumors. Get straight to the curated premieres, late-night cult
                    classics, and unmissable Gandhaar 2027 events. Reserve your seat before
                    the lights go down.
                </p>

                <button
                    type="button"
                    className="eb-cta-pill"
                    onClick={onSeeLineup}
                >
                    <span>SEE WHAT&apos;S LINED UP</span>
                    <span className="eb-cta-arrow" aria-hidden="true">→</span>
                </button>
            </div>
        </section>
    );
}