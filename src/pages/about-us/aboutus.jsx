import { useRef, useState } from "react";

import bg from "./bg.jpg";
const BACKGROUND_URL = bg;

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Caveat+Brush&family=League+Spartan:wght@900&family=Montserrat:wght@900&family=Zilla+Slab:wght@500;700&display=swap');
.about-us{--bg:#32343a;--red:#ec5a58;--cream:#ffdcc4;--ink:#33343a;--black:#222;--white:#f2f2f2;
 position:relative;isolation:isolate;overflow:hidden;background:transparent;color:var(--cream);font-family:'Zilla Slab',serif;min-height:100vh;padding:clamp(14px,3vw,40px);box-sizing:border-box}
:where(.about-us) :where(*){box-sizing:border-box;margin:0;padding:0}
.about-us h1{font:900 clamp(2.4rem,8vw,5rem)/1.1 Montserrat,sans-serif;text-transform:uppercase;
 background:radial-gradient(circle,#fffbe0 0 2px,#ffd23f 3px,transparent 4.5px) 0 0/13px 13px,#d50f0f;
 -webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #ffe98a;
 filter:drop-shadow(4px 4px 0 #7d0b0b);width:fit-content}
.about-us main{display:grid;grid-template-columns:1.2fr 1fr;gap:clamp(20px,4vw,60px);align-items:center;max-width:1200px;margin:30px auto 0}
.about-us .board{container-type:inline-size;width:100%;max-width:560px;margin:auto;cursor:pointer;padding-top:6%}
.about-us .stripes{height:11cqw;background:repeating-linear-gradient(120deg,var(--black) 0 7cqw,var(--white) 7cqw 14cqw);border:2px solid var(--black)}
.about-us .arm{transform-origin:0 100%;transform:rotate(-16deg);position:relative;z-index:1}
.about-us .clap .arm{animation:au-clap .7s ease-in forwards}
@keyframes au-clap{35%{transform:rotate(-26deg)}65%{transform:rotate(0)}75%{transform:rotate(-4deg)}85%,100%{transform:rotate(0)}}
.about-us .slate{background:var(--black);color:var(--white);padding:3cqw 5cqw 5cqw;font:700 4cqw 'Zilla Slab',serif;text-transform:uppercase;border-radius:0 0 8px 8px;box-shadow:0 14px 30px #0007}
.about-us .row{border-bottom:2px solid var(--white);padding:2.5cqw 0 1cqw}
.about-us .three{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;border-bottom:2px solid var(--white)}
.about-us .three div{height:15cqw;padding-top:1.5cqw}.about-us .three div+div{border-left:2px solid var(--white)}
.about-us .three b,.about-us .row b{font-family:'Caveat Brush',cursive;color:var(--cream);font-size:5.5cqw;font-weight:400}
.about-us .three b{display:block}
.about-us .tap{display:block;margin:18px auto 0;font:700 1.1rem 'Zilla Slab',serif;background:var(--red);color:var(--cream);border:2px solid var(--cream);border-radius:30px;padding:8px 34px;cursor:pointer}
.about-us .logo{aspect-ratio:1;width:100%;max-width:440px;margin:auto;border:3px dashed var(--cream);border-radius:20px;display:grid;place-items:center;font-size:1.4rem;text-align:center}
.about-us .logo img{width:100%;height:100%;object-fit:contain}
.about-us dialog{margin:auto;border:0;background:transparent;width:min(94vw,600px);max-height:94vh;max-height:94dvh;overflow:auto;color:var(--cream)}
.about-us dialog::backdrop{background:#000c}
.about-us dialog[open]{animation:au-pop .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes au-pop{from{transform:scale(.3) rotate(-8deg);opacity:0}}
.about-us .ticket{background:var(--red);padding:30px clamp(14px,4vw,30px);text-align:center;
 --m:radial-gradient(circle 12px at 50% 0,#0000 98%,#000) top/34px 51% repeat-x,radial-gradient(circle 12px at 50% 100%,#0000 98%,#000) bottom/34px 51% repeat-x;
 -webkit-mask:var(--m);mask:var(--m)}
.about-us .frame{border:3px solid var(--ink);border-radius:26px;padding:18px clamp(12px,3.5vw,28px)}
.about-us .close{float:right;background:var(--ink);color:var(--cream);border:0;width:36px;height:36px;border-radius:50%;font-size:1.3rem;cursor:pointer}
.about-us .lca{clear:both;color:var(--ink);font:700 1.8rem/1.05 'Zilla Slab',serif}
.about-us .lca span{display:block;color:var(--cream)}
.about-us .lca em{display:block;color:var(--ink);font:400 2.3rem 'Caveat Brush',cursive}
.about-us h2{font:900 clamp(2rem,10vw,4rem)/1.1 'League Spartan',sans-serif;text-transform:uppercase;letter-spacing:.06em;text-shadow:4px 4px 0 #6d2b2e;margin-top:12px}
.about-us h3{color:var(--ink);font-size:clamp(1.2rem,4.5vw,1.7rem);text-transform:uppercase}
.about-us .cells{display:grid;grid-template-columns:repeat(3,1fr);border-block:3px solid var(--ink);margin:16px 0;font-size:clamp(.95rem,3.8vw,1.35rem);text-transform:uppercase}
.about-us .cells div{padding:14px 2px;display:grid;place-items:center}.about-us .cells div+div{border-left:3px solid var(--ink)}
.about-us p{font-size:1.08rem;line-height:1.55;color:#fff5ee;text-shadow:0 1px 1px #0005;margin-top:10px}
.about-us .dots{border-top:9px dotted var(--ink);margin:20px 0}
.about-us .links{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.about-us .links>*{font:700 1rem 'Zilla Slab',serif;background:var(--ink);color:var(--cream);border:0;border-radius:6px;padding:11px 16px;text-decoration:none;cursor:pointer}
@media(max-width:760px){.about-us main{grid-template-columns:1fr}.about-us .logo{max-width:320px}}
@media(prefers-reduced-motion:reduce){.about-us *{animation-duration:.01s!important}}
.about-us main{grid-template-columns:1fr}
.about-us::before{content:"";position:absolute;inset:-20px;z-index:-1;background:linear-gradient(#000a,#000a),url("${BACKGROUND_URL}") center/cover no-repeat;filter:blur(4px)}
`;

export default function AboutUs() {
  const ticket = useRef(null);
  const timer = useRef(null);
  const [clap, setClap] = useState(false);
  const [liked, setLiked] = useState(false);
  const [shareText, setShareText] = useState("Share");

  const action = () => {
    if (clap) return;
    setClap(true);
    timer.current = setTimeout(() => {
      ticket.current?.showModal();
      if (ticket.current) ticket.current.scrollTop = 0;
    }, 750);
  };

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareText("Link copied");
      }
    } catch {
      // the visitor closed the share menu
    }
  };

  return (
    <div className="about-us">
      <style>{styles}</style>
      <h1>About Us</h1>
      <main>
        <section>
          <div className={clap ? "board clap" : "board"} onClick={action}>
            <div className="arm stripes" />
            <div className="stripes" />
            <div className="slate">
              <div className="row">Production <b>Gandhaar 2027</b></div>
              <div className="three">
                <div>Scene<b>About</b></div>
                <div>Take<b>1</b></div>
                <div>Roll<b>2027</b></div>
              </div>
              <div className="row">Director <b>The Student Panel</b></div>
              <div className="row">Camera <b>The Cinema Chronicles</b></div>
              <div className="row">Date <b>29-31 January</b></div>
            </div>
          </div>
          <button className="tap" onClick={action}>Tap</button>
        </section>
      </main>

      <dialog
        ref={ticket}
        aria-labelledby="name"
        onClose={() => {
          clearTimeout(timer.current);
          setClap(false);
        }}
        onClick={(e) => e.target === ticket.current && ticket.current.close()}
      >
        <div className="ticket">
          <div className="frame">
            <button className="close" aria-label="Close" onClick={() => ticket.current.close()}>×</button>
            <div className="lca">LIGHTS!<span>CAMERA</span><em>ACTION!</em></div>
            <h2 id="name">Gandhaar</h2>
            <h3>The Cinema Chronicles</h3>
            <div className="cells">
              <div>3 Days</div>
              <div>Cultural</div>
              <div>Creative<br />Emotional</div>
            </div>
            <p>Gandhaar, the grand cultural fest of Cummins College of Engineering for Women, is more than just an event—it’s an emotion, a 4-day long celebration of talent, creativity, and unbridled enthusiasm. The fest boasts an array of captivating competitions like group singing, dance, masterchef cooking, painting, mehendi, doodling, departmental antakshari, treasure hunt, Cummins got talent, and many more.</p>
            <p>With vibrant intercollegiate contests like dance battles and street play performances, Gandhaar transforms the campus into a buzzing hub of artistic brilliance. Workshops offer students the chance to engage and boost their creativity.</p>
            <p>Adding to the excitement, Gandhaar’s star-studded nights feature mesmerizing live performances by renowned artists, an electrifying DJ night to dance your heart out, the most anticipated Faculty Dance Performance, and a Gandhaar dinner—a feast that brings everyone together to celebrate in style. The campus transforms into a vibrant haven during Gandhaar, with its lively atmosphere, colorful decorations, and buzzing energy.</p>
            <div className="dots" />
            <div className="links">
              <a href={"https://drive.google.com/file/d/1PRPeByw0F7X1M_4cBPh84s6R_azp58ko/view?usp=drivesdk"} target="_blank" rel="noopener">Watch Recap</a>
              <button aria-pressed={liked} onClick={() => setLiked(!liked)}>{liked ? "Liked" : "Like"}</button>
              <button onClick={share}>{shareText}</button>
              <a href={"https://www.instagram.com/gandhaar_cummins?utm_source=ig_web_button_share_sheet&dmpr=ZDNlZDc0MzIxNw=="} target="_blank" rel="noopener">Instagram</a>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
