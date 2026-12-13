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

const reindeerLooks = [
  {
    coat: ['#bf8a60', '#80583f', '#49372f'],
    antler: '#55473b',
    leftAntler: 'M242 91c-7-15-10-30-8-46 1-12-3-20-10-27m11 31-13-5m13 5 8-12m-18 8-9-2m18 9-7 14m-7-14-13-1',
    rightAntler: 'M274 91c4-18 12-31 25-39 10-6 14-14 13-22m-19 29-12-9m12 9 11-2m-5-5 8-13m-14 27 10 5m-2-17 12-4',
    markings: 'M87 143c15-12 32-17 49-16m-38 27c18-9 29-10 42-8',
  },
  {
    coat: ['#d0a078', '#996947', '#614536'],
    antler: '#655344',
    leftAntler: 'M242 91c-10-13-15-26-15-41 0-12-5-20-13-25m14 30-14-3m14 3 6-14m-20 7-10-5m23 18-10 12m-8-14-13 2',
    rightAntler: 'M274 91c2-20 8-35 19-46 8-8 10-17 7-25m-16 34-13-7m13 7 10-5m-4-7 5-14m-9 26 12 1m-15 6 8 11',
    markings: 'M84 139c12-9 24-12 36-12m-31 21c12-6 22-7 31-5m-24 14c9-4 18-4 25-2',
  },
  {
    coat: ['#a87956', '#644839', '#372f2b'],
    antler: '#493d34',
    leftAntler: 'M242 91c-4-17-3-33 3-47 5-11 3-20-3-27m1 32-12-8m12 8 11-9m-19 14-11-4m21 9-5 15m-4-16-13 3',
    rightAntler: 'M274 91c7-17 17-29 31-35 10-4 16-12 17-20m-23 28-10-11m10 11 12-1m-2-7 11-11m-21 23 11 7m-6-17 12-2',
    markings: 'M95 143c12-10 24-14 37-13m-31 24c13-7 23-8 34-5',
  },
  {
    coat: ['#c5a17b', '#81634d', '#51443a'],
    antler: '#635849',
    leftAntler: 'M242 91c-12-12-19-25-21-40-2-12-8-18-17-22m20 27-14-1m14 1 3-14m-21 7-11-7m24 19-12 10m-8-16-13 5',
    rightAntler: 'M274 91c0-20 5-36 15-48 7-9 8-18 4-26m-13 36-14-5m14 5 9-8m-7-6 3-14m-8 27 13 3m-16 5 5 12',
    markings: 'M91 141c14-8 27-10 41-8m-36 18c13-5 23-5 34-2',
  },
] as const

function Reindeer({
  flying,
  className = '',
  variant = 0,
}: {
  flying: boolean
  className?: string
  variant?: 0 | 1 | 2 | 3
}) {
  const look = reindeerLooks[variant]
  const bodyTransform = [
    '',
    'translate(5 0) scale(.94 1.04)',
    'translate(-8 1) scale(1.08 1)',
    'translate(7 5) scale(.92 .94)',
  ][variant]

  return (
    <div className={`reindeer ${flying ? 'is-flying' : ''} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 360 300">
        <defs>
          <linearGradient id={`deer-coat-${variant}`} x1="0" x2="1" y1="0" y2="1">
            <stop stopColor={look.coat[0]} />
            <stop offset=".52" stopColor={look.coat[1]} />
            <stop offset="1" stopColor={look.coat[2]} />
          </linearGradient>
          <linearGradient id={`deer-leg-${variant}`} x1="0" x2="1">
            <stop stopColor={look.coat[1]} />
            <stop offset="1" stopColor={look.coat[2]} />
          </linearGradient>
          <linearGradient id={`deer-muzzle-${variant}`} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#e5d5c1" />
            <stop offset="1" stopColor="#ad9075" />
          </linearGradient>
          <filter id={`nose-glow-${variant}`} x="-300%" y="-300%" width="700%" height="700%">
            <feGaussianBlur stdDeviation="9" result="glow" />
            <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={bodyTransform}>
        <ellipse cx="178" cy="286" rx="112" ry="8" fill="#263a3a" opacity=".17" />
        <path
          d={[
            'M67 143c-11-12-22-15-32-10 4 11 13 20 27 25l9-4z',
            'M68 145c-13-10-23-12-31-6 6 10 15 16 28 20l7-6z',
            'M67 141c-10-11-20-15-29-11 4 11 13 19 25 24l9-5z',
            'M67 147c-12-8-22-9-29-3 7 9 16 14 29 17l6-7z',
          ][variant]}
          fill={`url(#deer-coat-${variant})`}
        />
        <path d="M39 137c9-2 17 4 23 14-8-2-16-7-23-14Z" fill="#e6d8c7" opacity=".84" />

        <g className="leg leg-rear-far" fill={`url(#deer-leg-${variant})`} stroke="#3f332d" strokeOpacity=".32" strokeWidth="1.5">
          <path d="M91 178c-3 19-11 37-12 52-1 12 8 19 10 29l-3 20h12l7-21c2-9-3-16-3-25l11-48z" />
          <path d="m84 276 14 1 4 7c-5 3-15 3-22 0z" fill="#302b28" stroke="none" />
        </g>
        <g className="leg leg-front-far" fill={`url(#deer-leg-${variant})`} stroke="#3f332d" strokeOpacity=".32" strokeWidth="1.5">
          <path d="M202 171c7 15 11 31 16 44 5 12 2 19-4 30l-2 34h12l8-35c4-13 1-23-4-35l-11-46z" />
          <path d="m210 276 14 1 4 7c-5 3-15 3-22 0z" fill="#302b28" stroke="none" />
        </g>
        <g className="leg leg-rear-near" fill={`url(#deer-leg-${variant})`} stroke="#3f332d" strokeOpacity=".38" strokeWidth="1.5">
          <path d="M122 187c5 18 9 34 9 47 0 10-11 17-13 27l-1 22h12l8-22c4-11 1-18-1-28l8-42z" />
          <path d="m116 278 14 1 4 7c-5 3-15 3-22 0z" fill="#292724" stroke="none" />
        </g>
        <g className="leg leg-front-near" fill={`url(#deer-leg-${variant})`} stroke="#3f332d" strokeOpacity=".38" strokeWidth="1.5">
          <path d="M222 165c8 17 17 32 19 48 2 12-7 19-8 29l3 41h12l5-43c2-12-2-22-6-34l-9-44z" />
          <path d="m236 278 14 1 4 7c-5 3-15 3-22 0z" fill="#292724" stroke="none" />
        </g>

        <path d="M57 148c2-22 18-40 42-49 21-8 49-7 69-2 27-4 52 5 66 24 11 14 15 31 8 48-8 22-34 34-67 38-42 6-89-1-108-18-10-9-13-23-10-41Z" fill={`url(#deer-coat-${variant})`} />
        <path d="M67 149c7-17 22-28 40-35 14-5 28-8 43-7-20 13-30 29-31 48-1 15 8 32 22 48-26-1-48-7-64-17-11-8-16-22-10-37Z" fill="#3c302a" opacity=".19" />
        {variant === 1 && <path d="M69 145c10-20 28-31 49-33-13 12-18 25-16 39 2 11 8 20 17 29-22-3-39-11-48-23-3-4-4-8-2-12Z" fill="#ead8c3" opacity=".67" />}
        {variant === 2 && <path d="M67 150c6-18 17-28 34-36-8 15-9 29-4 42 5 13 14 22 27 31-23-1-42-8-52-19-5-5-7-11-5-18Z" fill="#332d2a" opacity=".62" />}
        {variant === 3 && <g fill="#e6d6c1" opacity=".8"><ellipse cx="91" cy="131" rx="5" ry="2.5" /><ellipse cx="105" cy="126" rx="4" ry="2" /><ellipse cx="118" cy="129" rx="4" ry="2" /><ellipse cx="84" cy="141" rx="3" ry="2" /></g>}
        <path d="M62 164c26 12 53 15 81 11 27-4 48-15 67-33-2 23-17 42-41 53-34 14-79 13-103-3-7-5-10-16-4-28Z" fill={`url(#deer-muzzle-${variant})`} opacity=".72" />
        <path d="M70 125c21-17 49-25 79-24m-66 37c20-12 41-17 63-17m-48 57c20 8 43 10 65 6" fill="none" stroke="#f0d7b8" strokeOpacity=".19" strokeWidth="2" strokeLinecap="round" />
        <path d={look.markings} fill="none" stroke="#ead9c5" strokeOpacity={variant === 2 ? '.22' : '.46'} strokeWidth={variant === 1 ? '3' : '2'} strokeLinecap="round" />
        <path d="M190 125c12 5 20 17 20 31 0 16-9 28-21 36 22-3 39-15 46-32 7-17 2-35-9-49-9-11-20-17-34-20 7 9 6 22-2 34Z" fill="#372f2b" opacity=".2" />

        <path d="M203 131c8-20 20-39 34-48 10-6 24-8 37-4 17 5 27 17 29 30 2 9-4 17-13 20-11 4-24 2-35 8-11 6-19 18-31 31l-23-6z" fill={`url(#deer-coat-${variant})`} />
        <path d="M214 155c10 2 20 2 28-3-6 13-13 24-21 33l-19-9z" fill="#e2d4c3" opacity=".9" />
        <path d="M288 121c13 1 23 6 32 14-4 9-12 14-23 14-10 0-19-4-26-10 5-9 10-14 17-18Z" fill={`url(#deer-muzzle-${variant})`} />
        <path d="M298 133c9 0 15 2 22 6-5 6-12 8-21 7-6-1-11-3-15-6 4-4 8-6 14-7Z" fill="#3c302a" opacity=".25" />
        <path d="M223 104c-13-12-25-15-33-10 6 11 17 18 30 22m39-33c13-10 26-11 33-4-7 11-17 16-31 18" fill={look.coat[1]} />
        <path d="M224 105c-8-6-14-8-19-7m54-18c8-5 15-6 20-4" fill="none" stroke="#d5b393" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />

        <path d={look.leftAntler} fill="none" stroke={look.antler} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d={look.rightAntler} fill="none" stroke={look.antler} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M239 83c-2-14-1-25 3-35m33 39c7-14 15-23 25-29" fill="none" stroke="#d3c5ad" strokeOpacity=".42" strokeWidth="1.5" />

        <ellipse cx="283" cy="113" rx="3" ry="4" fill="#211e1a" />
        <circle cx="284" cy="112" r="1" fill="#f2e7d8" />
        <path d="M273 120c4 2 8 2 12 1" fill="none" stroke="#47372e" strokeWidth="1.6" strokeLinecap="round" />
        <circle
          className={flying ? 'rudolph-nose is-lit' : 'rudolph-nose'}
          cx="318"
          cy="141"
          r={variant === 0 ? 5 : 4}
          fill={flying ? '#ed2634' : '#43332c'}
          filter={flying ? `url(#nose-glow-${variant})` : undefined}
        />
        <path d="M115 110c9 6 17 8 26 8m-25 7c8 4 14 5 22 5" fill="none" stroke="#f0dfc7" strokeOpacity=".34" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  )
}

function Moon({ onClick, companionsArrived }: { onClick: () => void; companionsArrived: boolean }) {
  return (
    <button
      className={`moon ${companionsArrived ? 'moon-welcomed' : ''}`}
      type="button"
      onClick={onClick}
      aria-label={companionsArrived ? 'The reindeer have arrived to greet Rudolph' : 'Click the moon to call three reindeer to greet Rudolph'}
      aria-pressed={companionsArrived}
      title="Call Rudolph's friends"
    >
      <span aria-hidden="true" />
    </button>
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
  const [companionsArrived, setCompanionsArrived] = useState(false)

  const wakeTheMagic = () => {
    setCompanionsArrived(false)
    setFlying((wasFlying) => !wasFlying)
  }

  return (
    <main className={`christmas-page ${flying ? 'magic-awake' : ''} ${companionsArrived ? 'companions-welcomed' : ''}`}>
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

      <Moon onClick={() => setCompanionsArrived(true)} companionsArrived={companionsArrived} />
      <div className="flight-trail" aria-hidden="true" />
      <Reindeer flying={flying} />
      {([1, 2, 3] as const).map((variant) => (
        <Reindeer
          key={variant}
          flying={false}
          variant={variant}
          className={`companion companion-${variant} ${companionsArrived ? 'has-arrived' : ''}`}
        />
      ))}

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
      <div className={`magic-message ${companionsArrived ? 'friends-arrived' : ''}`} aria-live="polite">
        {companionsArrived ? 'Rudolph’s friends have arrived!' : flying ? 'Rudolph is leading the way!' : 'The sky is waiting for a little wonder.'}
      </div>
    </main>
  )
}

export default App
