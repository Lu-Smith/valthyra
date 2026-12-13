import { useState } from 'react'
import './App.css'

function ChristmasTree({ glowing }: { glowing: boolean }) {
  return (
    <svg className="tree-art" viewBox="0 0 300 500" aria-hidden="true">
      <defs>
        <linearGradient id="tree-green" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#286e50" />
          <stop offset="0.5" stopColor="#164c3a" />
          <stop offset="1" stopColor="#0d352d" />
        </linearGradient>
        <linearGradient id="tree-gold" x1="0" x2="1">
          <stop stopColor="#f2d89a" />
          <stop offset="1" stopColor="#b8843f" />
        </linearGradient>
        <filter id="star-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="150" cy="474" rx="115" ry="14" fill="#274444" opacity=".18" />
      <path d="M150 31 130 81 143 77 103 139 121 132 75 202 103 194 51 272 112 257 79 319 132 306 105 359 149 346 149 424 175 424 174 346 218 359 191 306 244 319 211 257 272 272 220 194 248 202 202 132 220 139 180 77 193 81Z" fill="url(#tree-green)" stroke="#b4d2b7" strokeOpacity=".23" strokeWidth="2" />
      <path d="M150 47 127 101 147 91 101 163 128 153 77 226 119 213 63 282 132 267 102 324 148 313M183 91 215 147 193 141 239 207 213 201 262 267 211 253 239 309 190 299 213 345" fill="none" stroke="#91b99c" strokeOpacity=".32" strokeWidth="5" strokeLinecap="round" />
      <path d="M143 424h34v42h-34z" fill="#79553c" />
      <path d="M146 430h28" stroke="#a77a52" strokeWidth="3" opacity=".65" />
      <path d="M109 133c25 15 56 18 82 7M81 221c43 23 92 28 139 15M64 282c52 24 118 31 172 15M101 341c34 15 69 18 99 10" fill="none" stroke="#d7c18d" strokeOpacity=".75" strokeWidth="2" />
      <path d="M150 95c-20 27 33 37 2 62s-22 35 6 55 27 32-1 48-31 31 4 52 31 30-7 54" fill="none" stroke="#e8cb83" strokeWidth="2.5" strokeDasharray="1 3" />
      <g className={glowing ? 'tree-lights lights-on' : 'tree-lights'}>
        <circle cx="148" cy="117" r="5" fill="#ffe6a1" /><circle cx="184" cy="151" r="5" fill="#e8a9a0" />
        <circle cx="112" cy="181" r="5" fill="#f2d89a" /><circle cx="201" cy="211" r="5" fill="#f5cb70" />
        <circle cx="139" cy="235" r="5" fill="#e8a9a0" /><circle cx="99" cy="265" r="5" fill="#f5cb70" />
        <circle cx="188" cy="284" r="5" fill="#ffe6a1" /><circle cx="144" cy="318" r="5" fill="#e8a9a0" />
        <circle cx="214" cy="329" r="5" fill="#f5cb70" /><circle cx="117" cy="365" r="5" fill="#ffe6a1" />
        <circle cx="174" cy="378" r="5" fill="#e8a9a0" />
      </g>
      <g stroke="#f0e2bd" strokeWidth="1.5" opacity=".85">
        <path d="M128 176v12m-6-6h12M222 246v12m-6-6h12M165 286v12m-6-6h12M91 315v12m-6-6h12M199 359v12m-6-6h12" />
      </g>
      <g fill="url(#tree-gold)" stroke="#f9e9bd" strokeWidth="2">
        <circle cx="176" cy="183" r="9" /><circle cx="148" cy="274" r="9" />
        <circle cx="216" cy="292" r="8" /><circle cx="111" cy="306" r="8" />
        <circle cx="183" cy="338" r="9" /><circle cx="130" cy="385" r="8" />
      </g>
      <path d="m164 12 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#f6df9e" stroke="#fff3d4" strokeWidth="2" filter="url(#star-glow)" />
      <path d="M150 28c-10-9-13-15-13-21m14 21c10-9 13-15 13-21" fill="none" stroke="#f7edce" strokeWidth="2" />
    </svg>
  )
}

function Reindeer({ flying }: { flying: boolean }) {
  return (
    <div className={`reindeer ${flying ? 'is-flying' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 360 300">
        <defs>
          <linearGradient id="deer-coat" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#b47750" /><stop offset=".55" stopColor="#805239" /><stop offset="1" stopColor="#503a31" />
          </linearGradient>
          <filter id="nose-glow" x="-300%" y="-300%" width="700%" height="700%">
            <feGaussianBlur stdDeviation="9" result="glow" />
            <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <ellipse cx="156" cy="162" rx="82" ry="48" fill="url(#deer-coat)" />
        <path d="M207 177c19 15 33 39 34 68l-7 36h-12l-2-42-20-26-16 67h-12l3-67-22-29z" fill="#593d30" />
        <path d="M112 189c-2 23-5 48-15 72l-8 18h13l17-21 12-55zM158 199c5 22 5 42-1 64l-1 16h12l11-19 1-48z" fill="#684632" />
        <path d="m86 278 17 1 4 7H83zM149 278h18l3 7h-22zM210 277h17l4 7h-24zM236 277h15l4 7h-19z" fill="#302b29" />
        <path d="M85 130c-17-13-23-8-27 2 12 4 20 9 27 15M226 130c18-23 32-30 47-25-10 11-22 23-39 34" fill="#805239" />
        <path d="M208 111c12-23 29-31 49-30 16 1 30 12 34 27 3 12-4 23-18 25-19 3-31 2-43 14l-25-1z" fill="url(#deer-coat)" />
        <path d="M278 129c11 1 21 5 30 12-10 11-24 13-38 8l-10-9z" fill="#d0a47b" />
        <path d="M224 113c-14-14-22-12-27-5 8 8 15 13 25 17M267 111c10-14 19-17 26-12-6 10-12 16-23 22" fill="#754a35" />
        <ellipse cx="281" cy="122" rx="3.5" ry="4" fill="#1f1b1a" />
        <circle className={flying ? 'rudolph-nose is-lit' : 'rudolph-nose'} cx="303" cy="140" r="7" fill="#6e4235" />
        <path d="M243 88c-1-20 3-32 12-42 9-10 13-18 11-29m-12 33-15-7m15 7 12-8m-23 17-11-2m33-13 12-10m-40 19-5-14m5 14 12-3" fill="none" stroke="#59483c" strokeWidth="5" strokeLinecap="round" />
        <path d="M277 91c9-18 19-26 31-27 11 0 18 8 17 18-11-5-17-3-24 3m-6-12 4-13m6 11 11-10m-31 22-12-4" fill="none" stroke="#59483c" strokeWidth="5" strokeLinecap="round" />
        <path d="M84 153c-14 0-22 5-28 15" fill="none" stroke="#5d402f" strokeWidth="8" strokeLinecap="round" />
        <path d="M119 133c26 13 56 16 81 5" fill="none" stroke="#d39b6c" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function WinterLandscape() {
  return (
    <svg className="landscape" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="winter-sky" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#172b3b" /><stop offset=".48" stopColor="#667c89" /><stop offset=".74" stopColor="#e5b994" /><stop offset="1" stopColor="#f5dfc7" /></linearGradient>
        <linearGradient id="snow" x1="0" x2="0.2" y1="0" y2="1"><stop stopColor="#fffaf0" /><stop offset="1" stopColor="#bed0d0" /></linearGradient>
        <linearGradient id="distant-snow" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#f5ded0" /><stop offset="1" stopColor="#c5d3d5" /></linearGradient>
        <radialGradient id="sunset" cx="50%" cy="60%" r="55%"><stop stopColor="#f4c7a6" stopOpacity=".78" /><stop offset="1" stopColor="#f4c7a6" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1440" height="820" fill="url(#winter-sky)" />
      <ellipse cx="770" cy="392" rx="690" ry="340" fill="url(#sunset)" />
      <circle cx="1075" cy="166" r="2" fill="#fff7de" opacity=".8" /><circle cx="1254" cy="239" r="1.5" fill="#fff7de" opacity=".7" /><circle cx="327" cy="213" r="2" fill="#fff7de" opacity=".6" /><circle cx="911" cy="99" r="1.5" fill="#fff7de" opacity=".7" />
      <path d="m0 481 96-45 62 12 108-115 70 50 89-99 100 130 94-72 72 26 104-162 78 39 87-115 109 118 82-57 71 60 98-18 124 86v190H0Z" fill="#a7b9bf" opacity=".7" />
      <path d="m0 449 106-19 47 17 111-115 48 56 107-106 82 113 50-8 72 76 94-138 78-22 98-131 73 35 93 98 57-28 102 109 87-13 134 66v90H0Z" fill="url(#distant-snow)" />
      <path d="m212 447 52-115 48 56 107-106 82 113-90-69-30 50-32-26-49 90zM676 448l94-138 78-22-61 43-25 48-34-21-26 47zM924 388l98-131 73 35-48-2-23 32-28-15-30 53z" fill="#fff4e8" opacity=".72" />
      <path d="M0 530c170-59 276-68 423-12s238 22 385-30 303-68 632-7v339H0Z" fill="#344b50" opacity=".87" />
      <path d="M0 565c177-66 292-29 414 2 139 35 244-14 367-42 151-34 330-46 659 14v281H0Z" fill="url(#snow)" />
      <path d="M0 666c185-79 293-53 456-12 138 35 265 29 397-16 203-70 393-49 587-12v194H0Z" fill="#f9f8ef" />
      <path d="M0 741c209-42 346-21 530 8 224 35 344-18 507-35 133-13 277 2 403 25v81H0Z" fill="#e9f0e9" />
      <g fill="#f7f5eb" opacity=".9"><circle cx="77" cy="589" r="4"/><circle cx="183" cy="619" r="3"/><circle cx="351" cy="574" r="3"/><circle cx="1172" cy="610" r="4"/><circle cx="1315" cy="568" r="3"/><circle cx="1018" cy="692" r="3"/><circle cx="309" cy="720" r="4"/><circle cx="861" cy="640" r="3"/></g>
    </svg>
  )
}

function App() {
  const [flying, setFlying] = useState(false)

  const wakeTheMagic = () => setFlying((wasFlying) => !wasFlying)

  return (
    <main className={`christmas-page ${flying ? 'magic-awake' : ''}`}>
      <WinterLandscape />
      <div className="snowfall snowfall-back" aria-hidden="true" />
      <div className="snowfall snowfall-front" aria-hidden="true" />

      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="Winter's Eve home">
          <span className="wordmark-star">✳</span> WINTER'S EVE
        </a>
        <span className="season-note"><span className="season-dot" /> A little Christmas magic</span>
      </header>

      <section className="greeting" id="home" aria-labelledby="page-title">
        <p className="eyebrow"><span /> A winter's tale <span /></p>
        <h1 id="page-title">The night<br />before <em>Christmas.</em></h1>
        <p className="intro">Somewhere beneath the northern lights,<br className="desktop-break" /> a little magic is waiting to take flight.</p>
        <div className="greeting-signoff"><span className="signoff-rule" /> MADE FOR THE MOST WONDERFUL TIME <span className="signoff-rule" /></div>
      </section>

      <div className="moon" aria-hidden="true"><span /></div>
      <div className="flight-trail" aria-hidden="true" />
      <Reindeer flying={flying} />

      <div className="tree-wrap">
        <button
          className="tree-button"
          type="button"
          onClick={wakeTheMagic}
          aria-label={flying ? 'Bring the reindeer back down' : 'Click the Christmas tree to help the reindeer fly'}
          aria-pressed={flying}
        >
          <span className="tree-hint">{flying ? 'THE MAGIC IS AWAKE' : 'TAP THE TREE'}</span>
          <ChristmasTree glowing={flying} />
          <span className="tree-ground-glow" />
        </button>
      </div>

      <div className="bottom-note"><span>❄</span> WISHING YOU A PEACEFUL CHRISTMAS <span>❄</span></div>
      <div className={`magic-message ${flying ? 'message-visible' : ''}`} aria-live="polite">
        {flying ? 'Rudolph is leading the way!' : 'The sky is waiting for a little wonder.'}
      </div>
    </main>
  )
}

export default App
