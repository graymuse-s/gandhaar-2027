// Initial state: light is CONSTANT ON right away so the scene is fully lit!
TweenMax.set("#drop", { scale: 0, transformOrigin: "50% 0%" });
TweenMax.set("#light", { opacity: 0.72 });

// Built-in Web Audio API sound effects (no external audio files needed)
function playSound(type) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === "shock") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.52);
    } else if (type === "whoosh") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.55);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
    } else if (type === "flourish") {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, now + i * 0.06);
            gain.gain.setValueAtTime(0.001, now + i * 0.06);
            gain.gain.linearRampToValueAtTime(0.14, now + i * 0.06 + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.9);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.06);
            osc.stop(now + i * 0.06 + 0.95);
        });
    }
}

// Spawns an explosion of emojis around the star
function launchEmojiBurst() {
    const container = document.getElementById("emoji-burst");
    const emojis = ["🍿", "✨", "🌟", "🤩", "🎬", "💫", "😱", "⭐"];
    for (let i = 0; i < 24; i++) {
        const el = document.createElement("span");
        el.className = "burst-emoji";
        el.textContent = emojis[i % emojis.length];
        container.appendChild(el);

        const angle = (Math.PI * 2 * i) / 24 + (Math.random() * 0.25 - 0.125);
        const dist = 160 + Math.random() * 240;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist;

        TweenMax.fromTo(
            el,
            1.1 + Math.random() * 0.5,
            { x: 0, y: 0, scale: 0.2, rotation: 0, opacity: 1 },
            {
                x,
                y,
                scale: 1 + Math.random() * 0.5,
                rotation: (Math.random() - 0.5) * 360,
                opacity: 0,
                ease: Power2.easeOut,
                onComplete: () => el.remove()
            }
        );
    }
}

function playAnimation() {
    const drop = document.getElementById("drop");
    const button = document.querySelector(".play-button");
    const lemon = document.getElementById("lemon");

    new TimelineMax()
        .to(lemon, 0.3, { transformOrigin: "50% 50%", scaleX: 0.6 })
        .to(lemon, 0.3, { scaleX: 1 }, "+=0.6");

    new TimelineMax()
        .to(drop, 0.7, { scale: 1 })
        .to(drop, 0.5, { y: 50 })
        .to(button, 0.5, { opacity: 0, onComplete: () => (button.style.pointerEvents = "none") });

    setTimeout(animateFace, 850);
}

function animateFace() {
    const scene = document.querySelector(".paradiso-img");
    const mouth = document.getElementById("mouth");
    const popcorn = document.querySelectorAll(".popcorn-piece");
    const rightCheek = document.getElementById("cheek--right");
    const leftCheek = document.getElementById("cheek--left");
    const light = document.getElementById("light");
    const leftEye = document.getElementById("eye--left");
    const rightEye = document.getElementById("eye--right");
    const leftEyebrow = document.getElementById("eyebrow--left");
    const rightEyebrow = document.getElementById("eyebrow--right");
    const chin = document.getElementById("chin");
    const hand = document.getElementById("hand");

    const frontScreen = document.getElementById("front-screen-view");
    const flash = document.getElementById("dramatic-flash");
    const burst = document.getElementById("light-burst");
    const stage = document.getElementById("star-reveal-stage");
    const starWrap = document.getElementById("star-photo-wrap");
    const replayBtn = document.getElementById("replay-btn");

    // Keep light CONSTANT before shock, then blink it rapidly during shock!
    TweenMax.set(light, { opacity: 0.8 });

    // Original hand & popcorn falling
    TweenMax.set(hand, { transformOrigin: "130% 120%", rotation: 45 });
    TweenMax.to(hand, 0.5, { rotation: 0 });
    TweenMax.staggerTo(popcorn, 0.5, { y: 300, ease: Power1.easeIn }, 0.1);

    // Quick eating chew before the SHOCK
    const chew = new TimelineMax({ delay: 0.8 });
    chew
        .to(mouth, 0.18, { transformOrigin: "50% 70%", scaleY: 0.45 })
        .to(mouth, 0.18, { scaleY: 1, y: -4 })
        .to(mouth, 0.18, { scaleY: 0.5, y: 4 })
        .to(chin, 0.18, { y: -4 }, 0)
        .to(chin, 0.18, { y: 4 }, 0.18)
        .to([leftCheek, rightCheek], 0.18, { y: -2 }, 0);

    // DRAMATIC SEQUENCE:
    // 1. Shock + Rapid light blink -> 2. Camera rotates 180deg Y to front view -> 3. Star Reveal!
    const drama = new TimelineMax({ delay: 1.45 });

    drama
        // 1. SHOCK! Big eyes, eyebrows shoot up, mouth freezes open, light blinks rapidly
        .add(() => playSound("shock"))
        .to(light, 0.08, { opacity: 0.15, repeat: 9, yoyo: true }, 0)
        .to(light, 0.15, { opacity: 0.9 }, 0.8)
        .to([leftEye, rightEye], 0.2, {
            transformOrigin: "50% 50%",
            scale: 2.35,
            ease: Back.easeOut.config(2.5)
        }, 0)
        .to([leftEyebrow, rightEyebrow], 0.2, { y: -18, ease: Power3.easeOut }, 0)
        .to(mouth, 0.2, { scaleY: 1.35, scaleX: 1.15, y: 4, ease: Elastic.easeOut.config(1, 0.4) }, 0)
        .to(scene, 0.05, { x: -14, y: 6, repeat: 9, yoyo: true }, 0.05)

        // 2. CAMERA ROTATES 180° from her face to what is in front of her
        .add(() => playSound("whoosh"), 1.05)
        .to(scene, 0.85, {
            rotationY: 180,
            scale: 0.55,
            opacity: 0,
            ease: Power3.easeInOut
        }, 1.05)
        .fromTo(frontScreen, 0.85,
            { rotationY: -180, scale: 0.6, opacity: 0 },
            { rotationY: 0, scale: 1, opacity: 1, ease: Power3.easeInOut },
            1.05
        )

        // 3. Flourish of light + sound + emojis + Star Reveal!
        .to(flash, 0.15, { opacity: 1 }, 2.15)
        .add(() => {
            playSound("flourish");
            launchEmojiBurst();
            stage.classList.add("active");
        }, 2.25)
        .to(frontScreen, 0.35, { opacity: 0, scale: 1.15 }, 2.25)
        .to(burst, 0.6, { opacity: 1, scale: 1.15, rotation: 45, ease: Power2.easeOut }, 2.25)
        .to(burst, 6, { rotation: 180, ease: Linear.easeNone }, 2.85)
        .to(stage, 0.2, { opacity: 1 }, 2.25)
        .to(starWrap, 0.9, { scale: 1, rotation: 0, ease: Elastic.easeOut.config(1, 0.6) }, 2.25)
        .to(flash, 0.6, { opacity: 0, ease: Power2.easeOut }, 2.35)
        .to(replayBtn, 0.4, { opacity: 1 }, 3.2);
}