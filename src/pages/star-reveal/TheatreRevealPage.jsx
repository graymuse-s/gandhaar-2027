import { useEffect, useRef } from "react";
import "./TheatreRevealPage.css";

const CROWD_ROWS = [
    { y: 150, count: 15, w: 46, h: 66, gap: 68, seatFill: "#4a0612", blobFill: "#120710", headR: 14, offset: 0 },
    { y: 235, count: 14, w: 54, h: 78, gap: 78, seatFill: "#680919", blobFill: "#150913", headR: 17, offset: 22 },
    { y: 335, count: 13, w: 62, h: 90, gap: 90, seatFill: "#8b0d1f", blobFill: "#11060f", headR: 20, offset: -14 },
    { y: 455, count: 11, w: 72, h: 106, gap: 106, seatFill: "#a81128", blobFill: "#0c040b", headR: 23, offset: 12 },
    { y: 585, count: 9, w: 84, h: 124, gap: 124, seatFill: "#c21630", blobFill: "#090308", headR: 26, offset: -8 },
];

const AISLE_ROWS = [
    { y: 120, count: 16, w: 54, h: 78, gap: 78, seatFill: "#4d0713", headR: 16 },
    { y: 215, count: 15, w: 64, h: 92, gap: 88, seatFill: "#6b091a", headR: 19 },
    { y: 325, count: 14, w: 74, h: 108, gap: 98, seatFill: "#8b0d1f", headR: 22 },
    { y: 450, count: 12, w: 86, h: 124, gap: 114, seatFill: "#a81128", headR: 26 },
    { y: 580, count: 10, w: 102, h: 140, gap: 132, seatFill: "#c21630", headR: 30 },
];

const AISLE_PALETTE = ["#1f1124", "#281520", "#172030", "#2f171a", "#1c1c28", "#331a26"];

export default function TheatreRevealPage({
    revealSrc = "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1200&auto=format&fit=crop",
}) {
    const rootRef = useRef(null);
    const handlersRef = useRef({});

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        let cancelled = false;
        let audioCtx = null;
        const activeTimers = [];
        const activeEmojis = [];

        const byId = (id) => root.querySelector(`#${id}`);
        const qAll = (sel) => root.querySelectorAll(sel);

        function buildBlurredTheatre() {
            const crowd = byId("theater-crowd-back");
            if (crowd) {
                crowd.innerHTML = "";
                CROWD_ROWS.forEach((r, rowIdx) => {
                    const totalW = r.count * r.gap;
                    const startX = 640 - totalW / 2 + (r.gap - r.w) / 2 + r.offset;
                    for (let i = 0; i < r.count; i++) {
                        const x = startX + i * r.gap;
                        const cx = x + r.w / 2;
                        const skipBlob = rowIdx >= 2 && Math.abs(cx - 640) < 170;
                        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
                        g.innerHTML = `
              <rect x="${x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="12" fill="${r.seatFill}" />
              <rect x="${x + 4}" y="${r.y + 4}" width="${r.w - 8}" height="${r.h * 0.65}" rx="9" fill="url(#seatHighlight)" />
              ${skipBlob
                                ? ""
                                : `
                <ellipse cx="${cx}" cy="${r.y + r.h * 0.72}" rx="${r.headR * 1.4}" ry="${r.headR * 1.02}" fill="${r.blobFill}" />
                <circle cx="${cx}" cy="${r.y + r.h * 0.34}" r="${r.headR}" fill="${r.blobFill}" />
              `
                            }
            `;
                        crowd.appendChild(g);
                    }
                });
            }

            const aisle = byId("aisle-seats-people");
            if (aisle) {
                aisle.innerHTML = "";
                AISLE_ROWS.forEach((r, rowIdx) => {
                    const totalW = r.count * r.gap;
                    const startX = 640 - totalW / 2 + (r.gap - r.w) / 2;
                    for (let i = 0; i < r.count; i++) {
                        const x = startX + i * r.gap;
                        const cx = x + r.w / 2;
                        const personColor = AISLE_PALETTE[(rowIdx * 3 + i) % AISLE_PALETTE.length];
                        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
                        g.innerHTML = `
              <rect x="${x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="14" fill="${r.seatFill}" />
              <ellipse cx="${cx}" cy="${r.y + r.h * 0.78}" rx="${r.headR * 1.48}" ry="${r.headR * 0.96}" fill="${personColor}" />
              <circle cx="${cx}" cy="${r.y + r.h * 0.42}" r="${r.headR}" fill="${personColor}" />
              <circle cx="${cx - r.headR * 0.28}" cy="${r.y + r.h * 0.38}" r="${Math.max(1.8, r.headR * 0.12)}" fill="#ffe89c" opacity="0.55" />
              <circle cx="${cx + r.headR * 0.28}" cy="${r.y + r.h * 0.38}" r="${Math.max(1.8, r.headR * 0.12)}" fill="#ffe89c" opacity="0.55" />
            `;
                        aisle.appendChild(g);
                    }
                });
            }
        }

        function getAudioCtx() {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            if (!audioCtx) audioCtx = new Ctx();
            if (audioCtx.state === "suspended") audioCtx.resume();
            return audioCtx;
        }

        function playSound(type) {
            const ctx = getAudioCtx();
            if (!ctx) return;
            const now = ctx.currentTime;

            if (type === "crunch") {
                const bursts = [0, 0.045, 0.095];
                bursts.forEach((offset, idx) => {
                    const dur = idx === 1 ? 0.075 : 0.055;
                    const bufferSize = Math.floor(ctx.sampleRate * dur);
                    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
                    }
                    const src = ctx.createBufferSource();
                    src.buffer = buffer;

                    const bp = ctx.createBiquadFilter();
                    bp.type = "bandpass";
                    bp.frequency.setValueAtTime(1400 + idx * 950 + Math.random() * 500, now + offset);
                    bp.Q.value = 1.9;

                    const g = ctx.createGain();
                    g.gain.setValueAtTime(0.18 - idx * 0.03, now + offset);
                    g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);

                    src.connect(bp);
                    bp.connect(g);
                    g.connect(ctx.destination);
                    src.start(now + offset);
                });

                const thump = ctx.createOscillator();
                const tg = ctx.createGain();
                thump.type = "sine";
                thump.frequency.setValueAtTime(140, now + 0.02);
                thump.frequency.exponentialRampToValueAtTime(70, now + 0.14);
                tg.gain.setValueAtTime(0.09, now + 0.02);
                tg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                thump.connect(tg);
                tg.connect(ctx.destination);
                thump.start(now + 0.02);
                thump.stop(now + 0.17);
            } else if (type === "suspense") {
                const riser = ctx.createOscillator();
                const riserGain = ctx.createGain();
                riser.type = "sawtooth";
                riser.frequency.setValueAtTime(110, now);
                riser.frequency.exponentialRampToValueAtTime(520, now + 1.05);

                const lp = ctx.createBiquadFilter();
                lp.type = "lowpass";
                lp.frequency.setValueAtTime(300, now);
                lp.frequency.exponentialRampToValueAtTime(2800, now + 1.05);

                riserGain.gain.setValueAtTime(0.001, now);
                riserGain.gain.linearRampToValueAtTime(0.14, now + 0.95);
                riserGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

                riser.connect(lp);
                lp.connect(riserGain);
                riserGain.connect(ctx.destination);
                riser.start(now);
                riser.stop(now + 1.18);

                [185, 277.18, 370, 740].forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.45);
                    g.gain.setValueAtTime(0.08 / (i + 1), now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
                    osc.connect(g);
                    g.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.58);
                });
            } else if (type === "pan") {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(260, now);
                osc.frequency.exponentialRampToValueAtTime(75, now + 0.8);
                g.gain.setValueAtTime(0.14, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.88);
            } else if (type === "flourish") {
                const boom = ctx.createOscillator();
                const bg = ctx.createGain();
                boom.type = "sine";
                boom.frequency.setValueAtTime(125, now);
                boom.frequency.exponentialRampToValueAtTime(38, now + 0.65);
                bg.gain.setValueAtTime(0.32, now);
                bg.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
                boom.connect(bg);
                bg.connect(ctx.destination);
                boom.start(now);
                boom.stop(now + 0.75);

                const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
                notes.forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = "triangle";
                    osc.frequency.setValueAtTime(freq, now + 0.05 + i * 0.055);
                    g.gain.setValueAtTime(0.001, now + 0.05 + i * 0.055);
                    g.gain.linearRampToValueAtTime(0.14, now + 0.05 + i * 0.055 + 0.03);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05 + i * 0.055 + 1.0);
                    osc.connect(g);
                    g.connect(ctx.destination);
                    osc.start(now + 0.05 + i * 0.055);
                    osc.stop(now + 0.05 + i * 0.055 + 1.05);
                });
            }
        }

        function ensureTweenMax(cb) {
            const run = () => {
                if (cancelled) return;
                const { TweenMax, TimelineMax, Power2, Power3, Back, Elastic, Linear } = window;
                if (!TweenMax || !TimelineMax) return;
                cb({ TweenMax, TimelineMax, Power2, Power3, Back, Elastic, Linear });
            };

            if (window.TweenMax && window.TimelineMax) {
                run();
                return;
            }

            let script = document.querySelector('script[data-gsap-tweenmax="2.1.3"]');
            if (!script) {
                script = document.createElement("script");
                script.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/2.1.3/TweenMax.min.js";
                script.async = true;
                script.dataset.gsapTweenmax = "2.1.3";
                document.head.appendChild(script);
            }
            script.addEventListener("load", run, { once: true });
        }

        ensureTweenMax(({ TweenMax, TimelineMax, Power2, Power3, Back, Elastic, Linear }) => {
            buildBlurredTheatre();

            TweenMax.set(byId("drop"), { scale: 0, transformOrigin: "50% 0%" });
            TweenMax.set(byId("light"), { opacity: 0.74 });
            TweenMax.set([byId("eye--left"), byId("eye--right")], { scale: 1.22, transformOrigin: "50% 50%" });

            function launchEmojiBurst() {
                const container = byId("emoji-burst");
                if (!container) return;
                const viewport = byId("theatre-viewport");
                const maxRadius = viewport
                    ? Math.min(viewport.clientWidth, viewport.clientHeight) * 0.48
                    : 260;
                const emojis = ["🍿", "✨", "🌟", "🎉", "🎬", "💫", "😱", "⭐", "🔥"];
                for (let i = 0; i < 30; i++) {
                    const el = document.createElement("span");
                    el.className = "burst-emoji";
                    el.textContent = emojis[i % emojis.length];
                    container.appendChild(el);
                    activeEmojis.push(el);

                    const angle = (Math.PI * 2 * i) / 30 + (Math.random() * 0.2 - 0.1);
                    const dist = maxRadius * (0.45 + Math.random() * 0.55);
                    const x = Math.cos(angle) * dist;
                    const y = Math.sin(angle) * dist;

                    TweenMax.fromTo(
                        el,
                        1.2 + Math.random() * 0.55,
                        { x: 0, y: 0, scale: 0.2, rotation: 0, opacity: 1 },
                        {
                            x,
                            y,
                            scale: 1 + Math.random() * 0.55,
                            rotation: (Math.random() - 0.5) * 360,
                            opacity: 0,
                            ease: Power2.easeOut,
                            onComplete: () => {
                                el.remove();
                                const idx = activeEmojis.indexOf(el);
                                if (idx !== -1) activeEmojis.splice(idx, 1);
                            },
                        }
                    );
                }
            }

            function resetShockExpression() {
                const targets = [
                    byId("eye--left"),
                    byId("eye--right"),
                    byId("sclera-left"),
                    byId("sclera-right"),
                    byId("iris-left"),
                    byId("iris-right"),
                    byId("pupil-left"),
                    byId("pupil-right"),
                    byId("eye-glow-left"),
                    byId("eye-glow-right"),
                    byId("eyebrow--left"),
                    byId("eyebrow--right"),
                    byId("mouth"),
                    byId("scene-svg"),
                    byId("popcorn-1"),
                    byId("popcorn-2"),
                ].filter(Boolean);

                TweenMax.killTweensOf(targets);
                TweenMax.set([byId("eye--left"), byId("eye--right")], { x: 0, y: 0, scale: 1.22, transformOrigin: "50% 50%" });
                TweenMax.set([byId("sclera-left"), byId("sclera-right")], { opacity: 0, scale: 1, transformOrigin: "50% 50%" });
                TweenMax.set([byId("iris-left"), byId("iris-right")], { scale: 1, transformOrigin: "50% 50%" });
                TweenMax.set([byId("pupil-left"), byId("pupil-right")], { opacity: 0, scale: 1, transformOrigin: "50% 50%" });
                TweenMax.set([byId("eye-glow-left"), byId("eye-glow-right")], { opacity: 0, scale: 1, transformOrigin: "50% 50%" });
                TweenMax.set([byId("eyebrow--left"), byId("eyebrow--right")], { x: 0, y: 0, scale: 1 });
                TweenMax.set(byId("mouth"), { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: "50% 70%" });
                TweenMax.set(byId("scene-svg"), { x: 0, y: 0 });
                TweenMax.set([byId("popcorn-1"), byId("popcorn-2")], {
                    x: 0,
                    y: 0,
                    rotation: 0,
                    scale: 1,
                    opacity: 1,
                    transformOrigin: "50% 50%",
                });
            }

            function animateFace() {
                const worldTrack = byId("world-track");
                const sceneSvg = byId("scene-svg");
                const mouth = byId("mouth");
                const rightCheek = byId("cheek--right");
                const leftCheek = byId("cheek--left");
                const light = byId("light");
                const leftEye = byId("eye--left");
                const rightEye = byId("eye--right");
                const scleras = [byId("sclera-left"), byId("sclera-right")].filter(Boolean);
                const irises = [byId("iris-left"), byId("iris-right")].filter(Boolean);
                const pupils = [byId("pupil-left"), byId("pupil-right")].filter(Boolean);
                const eyeGlows = [byId("eye-glow-left"), byId("eye-glow-right")].filter(Boolean);
                const leftEyebrow = byId("eyebrow--left");
                const rightEyebrow = byId("eyebrow--right");
                const chin = byId("chin");
                const hand = byId("hand");

                const panBlur = byId("pan-motion-blur");
                const flash = byId("dramatic-flash");
                const burst = byId("light-burst");
                const backBtn = byId("back-btn");
                const isMobileTrack = window.innerWidth <= 768;
                TweenMax.set(worldTrack, { transformOrigin: "50% 50%", backfaceVisibility: "hidden" });
                TweenMax.set(light, { opacity: 0.8 });
                TweenMax.set(hand, { transformOrigin: "130% 120%", rotation: 45 });
                TweenMax.to(hand, 0.55, { rotation: 0 });

                const p1 = byId("popcorn-1");
                const p2 = byId("popcorn-2");
                TweenMax.set([p1, p2], { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, transformOrigin: "50% 50%" });
                new TimelineMax()
                    .to(p1, 0.52, { x: 56, y: -48, rotation: 195, scale: 0.72, ease: Power2.easeInOut }, 0.05)
                    .to(p1, 0.14, { opacity: 0, scale: 0.35 }, 0.46)
                    .to(p2, 0.56, { x: 88, y: -60, rotation: -220, scale: 0.68, ease: Power2.easeInOut }, 0.32)
                    .to(p2, 0.14, { opacity: 0, scale: 0.35 }, 0.78);

                const chew = new TimelineMax({ delay: 0.3, repeat: 6, yoyo: true });
                chew
                    .add(() => playSound("crunch"))
                    .to(mouth, 0.22, { transformOrigin: "50% 70%", scaleY: 0.45, y: 2 })
                    .to(mouth, 0.22, { scaleY: 1.06, y: -4 })
                    .to(chin, 0.22, { y: -4 }, 0)
                    .to(chin, 0.22, { y: 4 }, 0.22)
                    .to([leftCheek, rightCheek], 0.22, { y: -2 }, 0)
                    .to(hand, 0.22, { rotation: -7, y: -5 }, 0.22);

                const drama = new TimelineMax({ delay: 5.2 });

                drama
                    .add(() => playSound("suspense"))
                    .to(light, 0.08, { opacity: 0.14, repeat: 11, yoyo: true }, 0)
                    .to(light, 0.15, { opacity: 0.92 }, 0.95)
                    .to(scleras, 0.16, { opacity: 1, scale: 1.25, transformOrigin: "50% 50%", ease: Back.easeOut.config(3) }, 0)
                    .to(eyeGlows, 0.18, { opacity: 0.9, scale: 1.35, transformOrigin: "50% 50%" }, 0)
                    .to(irises, 0.18, { scale: 1.15, transformOrigin: "50% 50%" }, 0)
                    .to(pupils, 0.16, { opacity: 1, scale: 0.72, transformOrigin: "50% 50%" }, 0.05)
                    .to([leftEye, rightEye], 0.2, { transformOrigin: "50% 50%", scale: 1.68, ease: Back.easeOut.config(3.2) }, 0)
                    .to(leftEye, 0.12, { x: 4, yoyo: true, repeat: 5 }, 0.12)
                    .to(rightEye, 0.12, { x: -4, yoyo: true, repeat: 5 }, 0.12)
                    .to([leftEyebrow, rightEyebrow], 0.22, { y: -24, ease: Power3.easeOut }, 0)
                    .to(mouth, 0.22, { scaleY: 1.42, scaleX: 1.18, y: 5, ease: Elastic.easeOut.config(1, 0.4) }, 0)
                    .to(sceneSvg, 0.05, { x: -10, y: 4, repeat: 9, yoyo: true }, 0.05)
                    .add(() => playSound("pan"), 0.85)
                    .to(
                        worldTrack,
                        0.9,
                        isMobileTrack
                            ? { yPercent: -66.6667, rotationX: 180, ease: Power3.easeInOut }
                            : { xPercent: -66.6667, rotationY: 180, ease: Power3.easeInOut },
                        0.55
                    )
                    .to(panBlur, 0.28, { opacity: 0 }, 1.2)
                    .to(
                        worldTrack,
                        0.22,
                        isMobileTrack
                            ? { rotationX: 0, ease: Power2.easeOut }
                            : { rotationY: 0, ease: Power2.easeOut },
                        1.4
                    )
                    .add(() => {
                        playSound("flourish");
                        launchEmojiBurst();
                    }, 2.25)
                    .to(burst, 0.65, { opacity: 1, scale: 1.15, rotation: 40, ease: Power2.easeOut }, 2.25)
                    .to(burst, 7, { rotation: 210, ease: Linear.easeNone }, 2.9)
                    .to(flash, 0.65, { opacity: 0, ease: Power2.easeOut }, 2.3)
                    .to(backBtn, 0.4, { opacity: 1 }, 2.95);
            }

            handlersRef.current.playAnimation = () => {
                getAudioCtx();
                const drop = byId("drop");
                const button = root.querySelector(".reveal-button");
                const lemon = byId("lemon");

                new TimelineMax()
                    .to(lemon, 0.3, { transformOrigin: "50% 50%", scaleX: 0.6 })
                    .to(lemon, 0.3, { scaleX: 1 }, "+=0.5");

                new TimelineMax()
                    .to(drop, 0.65, { scale: 1 })
                    .to(drop, 0.45, { y: 48 })
                    .to(button, 0.45, { opacity: 0, onComplete: () => (button.style.pointerEvents = "none") });

                const timer = setTimeout(animateFace, 750);
                activeTimers.push(timer);
            };

            handlersRef.current.backToTheatre = () => {
                const worldTrack = byId("world-track");
                const backBtn = byId("back-btn");
                const button = root.querySelector(".reveal-button");
                const isMobileTrack = window.innerWidth <= 768;

                playSound("pan");
                TweenMax.to(backBtn, 0.25, { opacity: 0 });
                TweenMax.to(
                    worldTrack,
                    0.65,
                    isMobileTrack
                        ? {
                            yPercent: 0,
                            rotationX: 0,
                            ease: Power3.easeInOut,
                            onComplete: () => {
                                resetShockExpression();
                                button.style.pointerEvents = "auto";
                                TweenMax.to(button, 0.35, { opacity: 1 });
                            },
                        }
                        : {
                            xPercent: 0,
                            rotationY: 0,
                            ease: Power3.easeInOut,
                            onComplete: () => {
                                resetShockExpression();
                                button.style.pointerEvents = "auto";
                                TweenMax.to(button, 0.35, { opacity: 1 });
                            },
                        }
                );
            };
        });

        return () => {
            cancelled = true;
            activeTimers.forEach(clearTimeout);
            activeEmojis.forEach((el) => el.remove());
            const TweenMax = window.TweenMax;
            if (TweenMax) {
                TweenMax.killTweensOf(qAll("*"));
            }
            if (audioCtx) {
                audioCtx.close().catch(() => { });
                audioCtx = null;
            }
        };
    }, []);

    return (
        <div className="theatre-reveal-page" ref={rootRef}>
            <div className="reveal-button" onClick={() => handlersRef.current.playAnimation?.()}>
                <svg className="lemon-play" viewBox="0 0 37.2 62.4" xmlns="http://www.w3.org/2000/svg">
                    <g id="lemon">
                        <path
                            fill="#F6D82F"
                            d="M35.8,25.5c0.5-0.4,1.1-0.8,1.3-1.4c0.2-0.5-0.2-2-0.9-2c0.1,0.1,0.2,0.2,0.4,0.3c-1.5-1.4-1-4.7-1.4-6.5
          c-1-4.3-3.2-8.2-6.6-11c-4.5-3.8-11.1-6.1-16.9-4.2c5.2-1.3,9.9,1.9,11.8,6.7c2.3,5.9,1.2,12.7-1.8,18c-2.4,4.2-6.4,8.6-11.5,8.9
          C5,34.6,1.7,30,0,25.7c1.3,7.1,8.3,10.6,14.9,11c4.6,0.3,9.4-0.9,13.2-3.5C31.2,31.2,32.8,27.8,35.8,25.5z"
                        />
                    </g>
                    <g id="drop">
                        <path
                            fill="#F5D72D"
                            d="M4.6,48c-2.8,4.4-3.2,7-0.1,11.2c3.1,4.2,8.2,4.3,11.3,0.2c3.2-4.1,2.8-6.7,0.1-11.2
          c-1.7-2.7-5.6-11.5-5.6-11.5S6.3,45.4,4.6,48z"
                        />
                    </g>
                </svg>
                <p>Reveal</p>
            </div>

            <div id="theatre-viewport">
                <div id="world-track">
                    <div id="scene-girl">
                        <svg id="scene-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <linearGradient id="hallWall" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#12040f" />
                                    <stop offset="55%" stopColor="#240713" />
                                    <stop offset="100%" stopColor="#070207" />
                                </linearGradient>
                                <linearGradient id="seatHighlight" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#ff6b7d" stopOpacity="0.24" />
                                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0.04" />
                                    <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
                                </linearGradient>
                                <linearGradient id="lightGrad" x1="640" y1="0" x2="640" y2="660" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#ffe875" stopOpacity="0.86" />
                                    <stop offset="100%" stopColor="#e2b117" stopOpacity="0" />
                                </linearGradient>
                                <linearGradient id="SVGID_1_" gradientUnits="userSpaceOnUse" x1="209.6" y1="248.9" x2="209.6" y2="312.6">
                                    <stop offset="0%" stopColor="#011C26" />
                                    <stop offset="100%" stopColor="#525B5E" />
                                </linearGradient>
                                <linearGradient id="SVGID_2_" gradientUnits="userSpaceOnUse" x1="281.8" y1="170.4" x2="314.1" y2="170.4">
                                    <stop offset="0%" stopColor="#011C26" />
                                    <stop offset="100%" stopColor="#525B5E" />
                                </linearGradient>
                                <linearGradient id="SVGID_5_" gradientUnits="userSpaceOnUse" x1="-180.3" y1="170.5" x2="-149.0" y2="170.5" gradientTransform="matrix(-1 0 0 1 -47.5 0)">
                                    <stop offset="0%" stopColor="#011C26" />
                                    <stop offset="100%" stopColor="#525B5E" />
                                </linearGradient>
                                <linearGradient id="chin_1_" gradientUnits="userSpaceOnUse" x1="889.9" y1="413.9" x2="889.9" y2="450.7" gradientTransform="matrix(0.9582 -0.2859 0.2859 0.9582 -750.0729 102.0271)">
                                    <stop offset="0%" stopColor="#011C26" />
                                    <stop offset="100%" stopColor="#525B5E" />
                                </linearGradient>
                                <linearGradient id="SVGID_31_" gradientUnits="userSpaceOnUse" x1="-202.3" y1="139.1" x2="-202.3" y2="234.6" gradientTransform="matrix(-1 0 0 1 -43.2606 0)">
                                    <stop offset="0%" stopColor="#E2B117" />
                                    <stop offset="100%" stopColor="#3D555E" stopOpacity="0" />
                                </linearGradient>
                                <linearGradient id="SVGID_32_" gradientUnits="userSpaceOnUse" x1="261.2" y1="140.1" x2="261.2" y2="202.3">
                                    <stop offset="0%" stopColor="#E2B117" />
                                    <stop offset="100%" stopColor="#3D555E" stopOpacity="0" />
                                </linearGradient>
                                <linearGradient id="SVGID_16_" gradientUnits="userSpaceOnUse" x1="-250.6" y1="156.2" x2="-250.6" y2="201.0" gradientTransform="matrix(-1 0 0 1 -43 0)">
                                    <stop offset="0%" stopColor="#011C26" />
                                    <stop offset="100%" stopColor="#525B5E" />
                                </linearGradient>
                                <radialGradient id="eyeBulgeGlow" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                                    <stop offset="60%" stopColor="#ffe875" stopOpacity="0.35" />
                                    <stop offset="100%" stopColor="#e2b117" stopOpacity="0" />
                                </radialGradient>
                            </defs>

                            <rect x="0" y="0" width="1280" height="720" fill="url(#hallWall)" />
                            <g id="theater-crowd-back"></g>
                            <ellipse cx="640" cy="450" rx="260" ry="240" fill="#060206" opacity="0.45" />

                            <g id="character-group" transform="translate(385, 195) scale(1.12)">
                                <g id="woman-hair-back">
                                    <path fill="#000C0F" d="M122,95 C100,155 88,235 102,310 C118,340 165,335 170,295 C165,245 155,190 155,140 Z" />
                                    <path fill="#000C0F" d="M294,95 C318,155 332,235 316,310 C300,340 250,335 245,295 C250,245 262,190 262,140 Z" />
                                    <path fill="#000C0F" d="M122,125 C120,65 162,24 208,24 C254,24 298,65 296,125 C292,185 312,265 292,315 L126,315 C106,265 126,185 122,125 Z" />
                                    <path opacity="0.28" fill="#E2B117" d="M135,105 C140,65 172,38 208,38 C244,38 278,65 283,105 C262,82 238,72 208,72 C178,72 154,82 135,105 Z" />
                                </g>

                                <path fill="url(#SVGID_1_)" d="M173.3,246.4c0,0,5.1,31.2-6.1,49.7c0,0,43.8,23.5,84.8,0c0,0-20-18.5-20-50.5L173.3,246.4z" />
                                <path fill="#D85B05" d="M321.4,441.6c0,8.2-43.9,14.9-97.9,14.9s-97.9-6.7-97.9-14.9c0-23.1-1.1-38.1-10.8-67.1
              c-10.1-75.3,40-50,53.5-78.1c0,0,18.2,8.8,47.5,8.8s37.3-8.8,37.3-8.8c5.7,23.7,68,7,68,72.1C321,411.9,321.4,441.6,321.4,441.6z" />

                                <g id="ear--left">
                                    <path fill="url(#SVGID_2_)" d="M290,141.5c12-8.5,33,16.7,20,32c-12.3,14.4-9.1,28-19.2,27.3C270.9,199.6,290,141.5,290,141.5z" />
                                </g>
                                <g id="ear--right">
                                    <path fill="url(#SVGID_5_)" d="M124.5,141.5c-12-8.5-30.3,22-20,32c13.6,13.2,9.1,28,19.2,27.3C143.6,199.6,124.5,141.5,124.5,141.5z" />
                                </g>

                                <path fill="none" stroke="#D9042B" strokeWidth="8" strokeMiterlimit="10" d="M166.4,298.1c0,0,18.5,8.8,48.3,8.8s38-8.8,38-8.8" />
                                <path fill="none" stroke="#F39200" strokeWidth="8" strokeMiterlimit="10" d="M167.2,296.1c0,0,18.2,8.8,47.5,8.8s37.3-8.8,37.3-8.8" />
                                <path fill="none" stroke="#D9042B" strokeWidth="8" strokeMiterlimit="10" strokeDasharray="0.5,6" d="M167.2,296.1c0,0,18.2,8.8,47.5,8.8s37.3-8.8,37.3-8.8" />

                                <path fill="#525B5E" d="M257.6,281l-46.9,14c-6.2,1.9-13,0.4-17.9-4L147,258.5c-7-5-12.2-12.2-14.6-20.5l-7.9-114.3
              c0-45.9,37.2-83.2,83.2-83.2h0c45.9,0,83.2,37.2,83.2,83.2l1,66.8c2.5,8.3,2.1,17.1-1,25.2l-20.4,52.3
              C268.6,274.2,263.8,279.1,257.6,281z" />

                                <circle id="chin" fill="url(#chin_1_)" cx="229.9" cy="273.8" r="14.8" />

                                <g id="eyebrow--left">
                                    <path fill="#000C0F" d="M226.6,99.8c0,0-6.6,5.3-2.1,9.8c4.5,4.5,32.6,1.6,32.6,1.6s8.4,6.1,15.6,8.9c-7-8-12.3-16.2-12.3-16.2L226.6,99.8z" />
                                </g>
                                <g id="eyebrow--right">
                                    <path fill="#000C0F" d="M188.7,99.8c0,0,6.6,5.3,2.1,9.8c-4.5,4.5-32.6,1.6-32.6,1.6s-8.4,6.1-15.6,8.9c7-8,12.3-16.2,12.3-16.2L188.7,99.8z" />
                                </g>

                                <g id="cheek--right">
                                    <path opacity="0.7" fill="url(#SVGID_31_)" d="M138,161.5c1.5-7.4,15.9-14.4,30.7-11.3c14.8,3.1,13.4,14.3,8.1,22.5
                c-6.3,9.8-16.6,28.9-16.3,42.3c0.3,13.3-15-7.9-15.5-19.9S135.5,173.6,138,161.5z" />
                                    <path fill="#FFFFFF" d="M146.6,155.7c-3.7,2.6-3.2,7.7,2.6,3.5C155,154.9,149.7,153.4,146.6,155.7z" />
                                </g>
                                <g id="cheek--left">
                                    <path opacity="0.7" fill="url(#SVGID_32_)" d="M280.3,151.3c-4.7-5.9-14.9-5.2-29.7-2c-14.8,3.1-14.8,15.5-8.1,22.5
                c6.7,7,17.3,10.1,23.6,19C272.3,199.7,292.9,167.3,280.3,151.3z" />
                                    <path fill="#FFFFFF" d="M273.1,150.9c-4.5-0.7-7.8,3.2-0.7,4.3C279.5,156.4,276.9,151.5,273.1,150.9z" />
                                </g>

                                <g id="woman-hair-front">
                                    <path fill="#000C0F" d="M123,110 C138,52 178,28 214,30 C252,32 288,60 296,115 C276,88 248,74 214,74 C178,74 146,88 123,110 Z" />
                                    <path fill="#000C0F" d="M124,104 C138,100 156,94 174,80 C158,106 144,126 128,154 Z" />
                                    <path fill="#000C0F" d="M294,104 C280,100 262,94 244,80 C260,106 274,126 290,154 Z" />
                                </g>

                                <path fill="url(#SVGID_16_)" d="M184.3,192.9c-4-6.3,4.3-14.5,11.2-14.5h2.1v-2.5c0-3.8,3.1-6.8,6.8-6.8h6.3c3.8,0,6.8,3.1,6.8,6.8
              v2.5h2.1c6.9,0,15.2,8.2,11.2,14.5c0,0-14.9,3-21.6,3S184.3,192.9,184.3,192.9z" />

                                <g id="eye--left">
                                    <circle id="eye-glow-left" cx="244.7" cy="133.4" r="24" fill="url(#eyeBulgeGlow)" opacity="0" />
                                    <ellipse id="sclera-left" fill="#FFFFFF" stroke="#000C0F" strokeWidth="2.6" cx="244.7" cy="133.4" rx="16.5" ry="17.5" opacity="0" />
                                    <ellipse id="iris-left" fill="#011C26" cx="244.7" cy="133.4" rx="9.5" ry="10.2" />
                                    <circle id="pupil-left" fill="#000000" cx="244.7" cy="133.4" r="3.1" opacity="0" />
                                    <path fill="none" stroke="#000C0F" strokeWidth="1.8" d="M238.5,130.5 Q244.7,125.5 251.5,129.5" />
                                    <circle fill="#FFFFFF" cx="242" cy="129.5" r="2.6" />
                                </g>
                                <g id="eye--right">
                                    <circle id="eye-glow-right" cx="174.1" cy="133.4" r="24" fill="url(#eyeBulgeGlow)" opacity="0" />
                                    <ellipse id="sclera-right" fill="#FFFFFF" stroke="#000C0F" strokeWidth="2.6" cx="174.1" cy="133.4" rx="16.5" ry="17.5" opacity="0" />
                                    <ellipse id="iris-right" fill="#011C26" cx="174.1" cy="133.4" rx="9.5" ry="10.2" />
                                    <circle id="pupil-right" fill="#000000" cx="174.1" cy="133.4" r="3.1" opacity="0" />
                                    <path fill="none" stroke="#000C0F" strokeWidth="1.8" d="M167.3,129.5 Q174.1,125.5 180.3,130.5" />
                                    <circle fill="#FFFFFF" cx="171.4" cy="129.5" r="2.6" />
                                </g>

                                <g id="mouth">
                                    <path fill="#011C26" d="M209,215.5c-19-0.6-23,40,6.5,38.5s44-21.7,41.2-34.5c-2.6-11.9-9-17.7-20.5-18.6S225,216,209,215.5z" />
                                    <path fill="#D9042B" d="M222.8,236c2.8-9.2,33.9-4.4,17.8,8c-16.1,12.4-27,4.5-27,4.5C201.3,242,211.5,231,222.8,236z" />
                                    <path fill="#F4CB89" d="M236.2,239.7c1.2,3.7-4.7,10.3-12.7,10.3s-4.5-10,0-12S235.1,236,236.2,239.7z" />
                                    <path fill="#FFFFFF" d="M220,242.5c1.4-4.4,10.7-7.1,14-3.9C239,243.4,217.3,250.9,220,242.5z" />
                                </g>

                                <g id="hand">
                                    <path fill="#F4CB89" d="M129.1,355l-3-0.6c-0.3-2.6-3.2-4.6-6-4.5c1.1-1.2,1.9-2.7,2.6-4.4l2.6,1.4l1.7-7.7l-2.7-0.2
                c0.1-1.1,0.1-2.2,0-3.2l2-0.3c0,0-0.8-3.8-2-5.2h-1.9c-0.2-0.2-0.5-0.4-0.8-0.5c9.8-3.5,5.8-10.8,5.9-13.8
                c0.1-8.5-8.6-10.5-12.6-11c-0.5-3.9-4.2-6.2-6.9-5.7c1.2-9.3-12.4-10.3-16-5.6c-0.5,0.7-1,1.4-1.3,2.1c-2-2.2-3.9-3.6-3.9-3.6
                s-2.3-5.6-13.6,3.3c-3.8,3-5.4,9,0.3,12c-3.3,2.3-0.3,10.7-0.3,10.7s0.4,0.2,1.2,0.4c-0.9,0.9-1.8,1.8-2.8,2.7
                c0,0-2.6,19.7,0.9,29.1c0.4,1,1.1,2,2,3.1l-1.6,1.7l3.7,4l1.8-0.3c0.2,0.4,0.3,0.7,0.4,1.1l-1.9,1.6l0.9-0.1c-4,1.8-4,12.8-1,13.9
                c2.3,0.8,4.3,0.9,6.1,0.6c0.2,1.3,0.4,2.5,0.4,3c0,0.4,1-0.1,2.3-0.9c0.9,2.3,3.5,3,6.1,2.2l1.9,2.1l3-1.3c0,0,4,3,7.7-2.7
                c0.2-0.4,0.5-0.8,0.7-1.1v3.8l2.7-0.3l-2.7,3.3c0,0,0.7,5,5,6.7l4.3-4v-2.7c0,0,6.7,2,6-2.3c0,0,2.3-3.3,1-5
                c-2.2-2.7-10-5.3-10.7-0.3l-5.4,0.3c4.2-8.6-4.3-13.4-9.6-9.6l-3.6-1.4c0.8-2.7,1.1-4.9,1.1-4.9c2.7,0.9,5,1.2,7.2,1.2l0.1,2.7
                c0,0,4.1,1.3,8.2-1.6l0.2-1.9l2.2,2.7c0,0,2.5-1.7,4.7-4.3c0.6,3.2,2.4,4,2.4,4l3,3.9l3.7-2.7l-1.5-3.2l4.2,1.1
                C127.3,362.6,130.4,358.8,129.1,355z" />
                                </g>

                                <g id="popcorn-box">
                                    <polygon fill="#6B0C22" points="259.5,470.2 335.5,436.7 333.1,376.5 254.8,408.4" />
                                    <path fill="#FFFFFF" d="M218.5,285.7L218.5,285.7c7.1-3.1,17.9-2.1,24.2,2.2l90.5,88.5l-19.1,8.3l-97-85.7C210.8,294.8,211.4,288.8,218.5,285.7z" />
                                    <path fill="#D9042B" d="M192.9,296.9L192.9,296.9c7.1-3.1,17.9-2.1,24.2,2.2l97,85.7l-19.1,8.3l-103.6-82.8C185.1,306,185.8,300,192.9,296.9z" />
                                    <path fill="#FFFFFF" d="M167.2,308.1L167.2,308.1c7.1-3.1,17.9-2.1,24.2,2.2L295,393.1l-19.1,8.3l-110.2-79.9C159.4,317.2,160.1,311.2,167.2,308.1z" />
                                    <path fill="#D9042B" d="M141.5,319.3L141.5,319.3c7.1-3.1,17.9-2.1,24.2,2.2l110.2,79.9l-19.1,8.3L140,332.7C133.7,328.4,134.4,322.4,141.5,319.3z" />
                                    <path fill="#A6BBBC" d="M131,339.2L131,339.2c-0.3-7.3,3.9-10.1,9.4-6.3l116.7,77l0.8,20.1l-116.5-70.8C135.9,355.4,131.2,346.5,131,339.2z" />
                                    <path fill="#6B0C22" d="M132,365.5L132,365.5c-0.3-7.3,3.9-10.1,9.4-6.3L257.9,430l0.8,20.1l-116.2-64.6C137,381.7,132.3,372.8,132,365.5z" />
                                    <path fill="#A6BBBC" d="M133.1,391.8L133.1,391.8c-0.3-7.3,3.9-10.1,9.4-6.3l116.2,64.6l0.8,20.1l-116-58.3C138.1,408,133.4,399.1,133.1,391.8z" />
                                </g>

                                <g id="popcorn-1" className="popcorn-piece">
                                    <path fill="#E39B2B" stroke="#7A4208" strokeWidth="1.6" strokeLinejoin="round"
                                        d="M164,274c-4.5,1-9.5-1.5-10.5-6.2-0.8-3.7,1.4-6.8,3.6-8.4-1.3-3.5,0.4-7.9,3.8-9.2 3.1-1.2,6.4,0,8.2,2.4 2.5-2.6,7.1-3,10.2-0.8 3.2,2.3,3.8,6.7,1.8,10 2.5,2.4,2.8,6.6,0.4,9.2-2.3,2.5-6.3,2.6-9.1,1-1.5,2.7-4.8,3.9-8.3,2.6z" />
                                    <path fill="#FFF8E2"
                                        d="M162,269c-2.6,0.3-5.2-1.2-5.7-3.8-0.4-2.1,0.9-3.9,2.3-4.9-0.7-2,0.2-4.4,2.2-5.2 1.8-0.7,3.6,0,4.7,1.4 1.5-1.5,4.1-1.7,5.8-0.5 1.8,1.3,2.1,3.8,1,5.7 1.4,1.4,1.6,3.8,0.2,5.3-1.3,1.4-3.6,1.5-5.2,0.6z" />
                                    <path fill="none" stroke="#C97D16" strokeWidth="1.4" strokeLinecap="round"
                                        d="M161,259.5c2.2,1.6,4.5,2.4,7.8,1.4M165.5,263.5c-1.4,2.1-1.3,4.2,0.2,6" />
                                </g>

                                <g id="popcorn-2" className="popcorn-piece">
                                    <path fill="#E39B2B" stroke="#7A4208" strokeWidth="1.6" strokeLinejoin="round"
                                        d="M132,286c-4.8,0.8-9.6-1.9-10.3-6.6-0.5-3.6,1.7-6.6,4-8.1-1-3.5,0.9-7.8,4.3-8.9 3.2-1,6.4,0.4,8,2.9 2.6-2.5,7.2-2.6,10.2-0.3 3,2.4,3.4,6.9,1.2,10 2.4,2.5,2.5,6.7,0,9.1-2.4,2.4-6.4,2.3-9.1,0.6-1.6,2.6-5,3.7-8.4,2.2z" />
                                    <path fill="#FFF8E2"
                                        d="M130.5,281.5c-2.6,0.2-5-1.4-5.4-4-0.3-2.1,1-3.8,2.4-4.7-0.6-2,0.5-4.3,2.4-5 1.8-0.6,3.6,0.2,4.6,1.7 1.5-1.4,4.1-1.5,5.8-0.2 1.7,1.4,1.9,3.9,0.7,5.7 1.4,1.4,1.4,3.8,0,5.2-1.4,1.3-3.6,1.3-5.2,0.3z" />
                                    <path fill="none" stroke="#C97D16" strokeWidth="1.4" strokeLinecap="round"
                                        d="M130,272c2.1,1.7,4.4,2.6,7.7,1.8M134,276.2c-1.5,2-1.5,4.1-0.1,5.9" />
                                </g>
                            </g>

                            <path id="light" fill="url(#lightGrad)" d="M565,0 L280,680 Q640,760 1000,680 L715,0 Z" />
                        </svg>
                    </div>

                    <div id="scene-aisle">
                        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <linearGradient id="aisleGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#140612" />
                                    <stop offset="60%" stopColor="#280916" />
                                    <stop offset="100%" stopColor="#070208" />
                                </linearGradient>
                            </defs>
                            <rect width="1280" height="720" fill="url(#aisleGrad)" />
                            <g id="aisle-seats-people"></g>
                        </svg>
                    </div>

                    <div id="scene-screen">
                        <div id="light-burst"></div>
                        <div id="screen-frame">
                            <img id="reveal-photo" src={revealSrc} alt="Reveal" />
                        </div>
                        <div className="screen-actions">
                            <button id="back-btn" onClick={() => handlersRef.current.backToTheatre?.()}>
                                ← Back
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div id="pan-motion-blur"></div>
            <div id="dramatic-flash"></div>
            <div id="emoji-burst"></div>
        </div>
    );
}