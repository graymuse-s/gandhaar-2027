import { useEffect, useRef, useState } from 'react';
import './meetTheTeam.css';

const teams = [
  {
    title: 'Director',
    people: [{ name: 'Anagha Nikam', role: 'Cultural Secretary', photo: 'anagha.jpg', single: true }],
  },
  {
    title: 'Assistant Cultural Secretaries · TY',
    people: [
      { name: 'Bhumika Hirani', role: 'Assistant Cultural Secretary · TY', photo: 'bhumika.jpg' },
      { name: 'Manaswi Pensalwar', role: 'Assistant Cultural Secretary · TY', photo: 'manaswi.jpg' },
    ],
  },
  {
    title: 'Assistant Cultural Secretaries · SY',
    people: [
      { name: 'Dhanlaxmi Kulkarni', role: 'Assistant Cultural Secretary · SY', photo: 'dhanlaxmi.jpg' },
      { name: 'Aditi Dahivelkar', role: 'Assistant Cultural Secretary · SY', photo: 'aditi.jpg' },
    ],
  },
  {
    title: 'Production Team',
    people: [
      { name: 'Vaishnavi Ahire', role: 'Technical Secretary', photo: 'vaishnavi.jpg' },
      { name: 'Purvi Kelkar', role: 'Treasurer', photo: 'purvi.jpg' },
      { name: 'Arya Desai', role: 'Operations Secretary', photo: 'arya.jpg' },
      { name: 'Aarohii Hanji', role: 'Magazine Secretary', photo: 'aarohii.jpg' },
      { name: 'Ananya Namde', role: 'Sports Secretary', photo: 'ananya.jpg', single: true },
    ],
  },
  {
    title: 'Website Team',
    people: [
      { name: 'Sneha Mukane', role: 'Lead Developer', photo: 'sneha.jpg' },
      { name: 'Anushka Ahirrao', role: 'Lead Developer', photo: 'anushka.jpg' },
      { name: 'Aarya Dunung', role: 'Developer', photo: 'aarya.jpg' },
      { name: 'Yukta Khanvilkar', role: 'Developer', photo: 'yukta.jpg' },
    ],
  },
];

function Person({ person }) {
  return (
    <article className={`person${person.single ? ' single' : ''}`}>
      <div className="portrait">
        <img src={`/images/${person.photo}`} alt={person.name} />
      </div>
      <div className="person-details">
        <div className="name">{person.name}</div>
        <div className="role">{person.role}</div>
      </div>
    </article>
  );
}

export default function MeetTheTeam() {
  const creditsRef = useRef(null);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const credits = creditsRef.current;
    if (!credits) return undefined;

    const pauseOnWheel = () => setPaused(true);
    credits.addEventListener('wheel', pauseOnWheel, { passive: true });
    return () => credits.removeEventListener('wheel', pauseOnWheel);
  }, []);

  return (
    <div className="mtt">
      <div className="backdrop" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <main className="cinema">
        <div className="topline">
          <span className="mark">GANDHAAR</span>
          <span>Behind the curtain</span>
        </div>

        <div className="viewport">
          <div
            className="credits-roll"
            ref={creditsRef}
            style={{
              animationDuration: `${62 / speed}s`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          >
            <header className="intro">
              <div className="eyebrow">The people who made it happen</div>
              <h1>Meet the Team</h1>
              <div className="sub">A little chaos · A lot of heart · One team</div>
            </header>

            {teams.map((team) => (
              <section className="section" key={team.title}>
                <h2 className="section-title">{team.title}</h2>
                <div className="people">
                  {team.people.map((person) => (
                    <Person key={person.name} person={person} />
                  ))}
                </div>
              </section>
            ))}

            <div className="closing">Brought to you by Team Gandhaar 2027</div>
          </div>
        </div>
      </main>

      <div className="controls" aria-label="Credits scroll controls">
        <button type="button" onClick={() => setPaused((value) => !value)}>
          {paused ? 'Play' : 'Pause'}
        </button>
        {[1, 2, 4].map((value) => (
          <button
            className={`speed${speed === value ? ' active' : ''}`}
            key={value}
            type="button"
            onClick={() => setSpeed(value)}
          >
            {value}×
          </button>
        ))}
      </div>
    </div>
  );
}

