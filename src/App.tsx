import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'

const chapters = [
  {
    number: 'I',
    title: 'The last night of Yule',
    setting: 'The old forest · Midwinter',
    image:
      'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1800&q=85',
    alt: 'A dark winter forest with tall, quiet trees',
    paragraphs: [
      'Beyond the last mountain, where the pines grew black against the snow, lay the elven village of Eiravel. Every window held a candle. Every table groaned beneath the Yule feast.',
      'It was the longest night of winter. The elders raised their cups and laughed at the old warning, though the oldest among them still remembered the words:',
    ],
    quote: 'When the final candle burns low, a beggar will come knocking. Give him nothing, and winter shall claim what remains.',
  },
  {
    number: 'II',
    title: 'The stranger at the gate',
    setting: 'The village threshold · After dusk',
    image:
      'https://images.unsplash.com/photo-1478265409131-1f65c88f965c?auto=format&fit=crop&w=1800&q=85',
    alt: 'Snow falling across a lonely woodland',
    paragraphs: [
      'Then came three knocks against the gate. Through the whirling snow, a bent old traveller stood beneath the arch, his cloak white with frost.',
      'His footprints were too deep for any man. Beneath his hood, two blue lights watched the village. He carried no gifts, no food, no name—only a question.',
    ],
    quote: '“Will you spare a little warmth for one who has none?”',
  },
  {
    number: 'III',
    title: 'The beggar’s request',
    setting: 'Beneath the elder tree · Candlelight',
    image:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1800&q=85',
    alt: 'A moonlit winter mountain beneath a starry sky',
    paragraphs: [
      'The stranger asked for three small things: a piece of bread, a place beside the fire, and a little kindness. The village elders turned him away. Yule, they said, was for the fortunate.',
      'But Liora, the youngest of them all, slipped through the watching crowd. She placed her last piece of honey-bread in his hands.',
    ],
    quote: '“Remember this night, little one. Kindness is the only treasure winter cannot bury.”',
  },
  {
    number: 'IV',
    title: 'The revealing',
    setting: 'The village square · Beneath the moon',
    image:
      'https://images.openai.com/static-rsc-4/LOchMrpL82N_llWsgqO8BdnSnFacMvwz4kNoSSQe2E1F1OK9XxU2llTbXpH9l2qfsNKCP7289239RNzlFqCyLP5UsUNXveqUqz4-iPWAT7hNnFkUWRH5-erm4CStTmZRJ35EQvcUK6ykCQfyg_iT4xgOSZ6r27KSqU3szJFpmH0?purpose=inline',
    alt: 'A majestic white dragon rising through icy winter clouds',
    paragraphs: [
      'Clouds swallowed the moon. The earth shuddered, and the stranger’s cloak fell away. White scales caught the candlelight; ancient wings unfurled over the rooftops, vast as the night itself.',
      'The beggar was a dragon—an old guardian of winter, who had walked the world for a thousand years, searching for a heart still willing to give.',
    ],
    quote: 'And beneath his shadow, the village remembered the legend.',
    reveal: true,
  },
  {
    number: 'V',
    title: 'The gift of Yule',
    setting: 'The elder tree · First light',
    image:
      'https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=1800&q=85',
    alt: 'A peaceful snow-covered forest glowing softly in winter light',
    paragraphs: [
      'The dragon turned to Liora. A breath of silver light passed from his lips into the ancient tree. Its bare branches awakened, blooming with golden leaves and crystals of ice.',
      'Every darkened window kindled. Warmth returned to the village, and snowflakes glimmered like tiny stars upon the ground.',
    ],
    quote: '“Gold will tarnish. Kingdoms will fall. But kindness, freely given, shall outlive the longest winter.”',
  },
  {
    number: 'VI',
    title: 'The legend lives on',
    setting: 'Eiravel · Every Yule',
    image:
      'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1800&q=85',
    alt: 'Snow-dusted evergreen trees in a quiet winter forest',
    paragraphs: [
      'The dragon vanished into the northern sky. In the snow, Liora found one white feather, which she placed in the hollow of the elder tree.',
      'From that Yule on, the elves left bread, blankets, and candles outside their doors—not for a king, nor a god, nor a dragon, but for the stranger who might need them most.',
      'And when the aurora danced above the forest, the oldest elves still whispered: “Look carefully. The Yule Beggar may be watching.”',
    ],
    quote: 'Some legends are not told to frighten us. They remind us what it means to be human.',
  },
]

const panelCount = chapters.length + 3

function App() {
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeChapter, setActiveChapter] = useState('I')
  const [chapterRailVisible, setChapterRailVisible] = useState(false)
  const [revealedChapters, setRevealedChapters] = useState<string[]>([])
  const [storyProgress, setStoryProgress] = useState(0)
  const audioContextRef = useRef<AudioContext | null>(null)
  const ambientGainRef = useRef<GainNode | null>(null)
  const storyRef = useRef<HTMLElement | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const revealChapter = useCallback((chapterNumber: string) => {
    setRevealedChapters((revealed) => (
      revealed.includes(chapterNumber) ? revealed : [...revealed, chapterNumber]
    ))
  }, [])

  useEffect(() => {
    const updateProgress = () => {
      const available = document.documentElement.scrollHeight - window.innerHeight
      setProgress(available > 0 ? (window.scrollY / available) * 100 : 0)
      const story = storyRef.current
      if (story) {
        const storyStart = story.getBoundingClientRect().top + window.scrollY
        const scrollRange = story.offsetHeight - window.innerHeight
        const rawProgress = scrollRange > 0 ? (window.scrollY - storyStart) / scrollRange : 0
        const nextProgress = Math.max(0, Math.min(1, rawProgress))
        const panelIndex = Math.round(nextProgress * (panelCount - 1))
        const chapterIndex = Math.max(0, Math.min(chapters.length - 1, panelIndex - 2))

        setStoryProgress(nextProgress)
        setActiveChapter(chapters[chapterIndex].number)
        setChapterRailVisible(rawProgress > 0 && rawProgress < 1)

        document.querySelectorAll('[data-story-chapter]').forEach((chapter) => {
          const bounds = chapter.getBoundingClientRect()
          if (bounds.left < window.innerWidth * 0.9 && bounds.right > window.innerWidth * 0.1) {
            revealChapter(chapter.getAttribute('data-chapter-number') ?? 'I')
          }
        })
      }
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const chapterNumber = entry.target.getAttribute('data-chapter-number') ?? 'I'
            revealChapter(chapterNumber)
          }
        })
      },
      { rootMargin: '0px' },
    )

    document.querySelectorAll('[data-story-chapter]').forEach((chapter) => observer.observe(chapter))

    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      observer.disconnect()
      void audioContextRef.current?.close()
    }
  }, [revealChapter])

  const scrollToPanel = (panelIndex: number) => {
    const story = storyRef.current
    if (!story) return

    const storyStart = story.getBoundingClientRect().top + window.scrollY
    const scrollRange = story.offsetHeight - window.innerHeight
    const boundedIndex = Math.max(0, Math.min(panelCount - 1, panelIndex))
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.scrollTo({
      top: storyStart + scrollRange * (boundedIndex / (panelCount - 1)),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  const toggleSound = async () => {
    let context = audioContextRef.current

    if (!context) {
      context = new window.AudioContext()
      audioContextRef.current = context

      const master = context.createGain()
      master.gain.value = 0
      master.connect(context.destination)
      ambientGainRef.current = master

      const noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate)
      const noiseData = noiseBuffer.getChannelData(0)
      for (let index = 0; index < noiseData.length; index += 1) {
        noiseData[index] = (Math.random() * 2 - 1) * 0.16
      }

      const wind = context.createBufferSource()
      wind.buffer = noiseBuffer
      wind.loop = true
      const windFilter = context.createBiquadFilter()
      windFilter.type = 'lowpass'
      windFilter.frequency.value = 360
      wind.connect(windFilter)
      windFilter.connect(master)
      wind.start()

      const lowNote = context.createOscillator()
      lowNote.type = 'sine'
      lowNote.frequency.value = 55
      const noteVolume = context.createGain()
      noteVolume.gain.value = 0.08
      lowNote.connect(noteVolume)
      noteVolume.connect(master)
      lowNote.start()
    }

    await context.resume()
    const nextEnabled = !soundEnabled
    ambientGainRef.current?.gain.setTargetAtTime(nextEnabled ? 0.035 : 0, context.currentTime, 0.3)
    setSoundEnabled(nextEnabled)
  }

  return (
    <main>
      <div className="reading-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress / 100})` }} />
      </div>

      <nav className={`chapter-rail${chapterRailVisible ? ' chapter-rail--visible' : ''}`} aria-label="Story chapters">
        <span className="chapter-rail__label">CHAPTER</span>
        <span className="chapter-rail__current">{activeChapter}</span>
        <span className="chapter-rail__divider" />
        <span className="chapter-rail__total">VI</span>
      </nav>

      <section
        className="parchment"
        id="story"
        ref={storyRef}
        style={{ height: `${panelCount * 100}svh` }}
        aria-label="The Yule Beggar, unrolling story"
      >
        <div
          className="parchment__stage"
          onTouchStart={(event) => {
            const touch = event.touches[0]
            touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null
          }}
          onTouchEnd={(event) => {
            const start = touchStartRef.current
            const touch = event.changedTouches[0]
            touchStartRef.current = null
            if (!start || !touch) return

            const deltaX = start.x - touch.clientX
            const deltaY = start.y - touch.clientY
            if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
              const currentPanel = Math.round(storyProgress * (panelCount - 1))
              scrollToPanel(currentPanel + Math.sign(deltaX))
            }
          }}
          onWheel={(event) => {
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
              window.scrollBy({ top: event.deltaX, behavior: 'auto' })
            }
          }}
        >
          <div
            className="parchment__track"
            style={{ transform: `translate3d(-${storyProgress * (panelCount - 1) * 100}vw, 0, 0)` }}
          >
            <article className="story-panel story-panel--cover" aria-labelledby="opening-title">
              <section className="opening">
                <div className="opening__image" aria-hidden="true" />
                <div className="opening__veil" aria-hidden="true" />
                <header className="topbar">
                  <a className="wordmark" href="#top" aria-label="Valthyra home">
                    <span className="wordmark__sigil" aria-hidden="true">✳</span>
                    <span>VALTHYRA</span>
                  </a>
                  <span className="topbar__edition">A WINTER FOLKLORE</span>
                </header>

                <div className="opening__content" id="top">
                  <p className="eyebrow"><span /> A TALE FROM THE OLD NORTH <span /></p>
                  <h1 id="opening-title">The Yule<br /><em>Beggar</em></h1>
                  <p className="opening__lede">
                    An ancient tale of winter, forgotten kindness,<br className="desktop-break" /> and a dragon beneath the snow.
                  </p>
                  <button className="seal-button" type="button" onClick={() => scrollToPanel(1)}>
                    <span className="seal-button__star" aria-hidden="true">✳</span>
                    <span>Unseal the legend</span>
                    <span className="seal-button__arrow" aria-hidden="true">↓</span>
                  </button>
                  <p className="opening__note">A STORY TO BE READ BY CANDLELIGHT</p>
                </div>

                <div className="opening__coordinates" aria-hidden="true">
                  <span>66° 33' N</span>
                  <span className="opening__coordinates-rule" />
                  <span>THE LONGEST NIGHT</span>
                </div>
                <div className="opening__scroll-cue" aria-hidden="true">
                  <span>SCROLL TO BEGIN</span>
                  <span className="opening__scroll-line" />
                </div>
              </section>
            </article>

            <article className="story-panel story-panel--prologue" aria-labelledby="scroll-prologue-title">
              <div className="story-prologue__content">
                <p className="story-prologue__eyebrow">THE CHRONICLES OF VALTHYRA</p>
                <span className="story-prologue__sigil" aria-hidden="true">✳</span>
                <h2 id="scroll-prologue-title">A legend<br /><em>unfurled</em></h2>
                <p>In the oldest winters, when the world was young, a stranger came to the door.</p>
                <span className="story-prologue__hint">SCROLL DOWN TO UNROLL THE TALE <span aria-hidden="true">↔</span></span>
              </div>
              <div className="story-prologue__seal" aria-hidden="true">
                <span>✳</span>
                <small>YULE<br />MMXXVI</small>
              </div>
            </article>

            {chapters.map((chapter, index) => (
              <article
                className={`story-panel story-panel--chapter${chapter.reveal ? ' story-panel--reveal' : ''}${revealedChapters.includes(chapter.number) ? ' story-panel--revealed' : ''}`}
                id={index === 0 ? 'chapter-i' : undefined}
                key={chapter.number}
                data-story-chapter
                data-chapter-number={chapter.number}
                aria-labelledby={`chapter-title-${chapter.number}`}
              >
                <div className="story-panel__scene">
                  <img src={chapter.image} alt={chapter.alt} loading={index === 0 ? 'eager' : 'lazy'} />
                  <div className="story-panel__scene-shade" aria-hidden="true" />
                  <span className="story-panel__scene-index" aria-hidden="true">{chapter.number}</span>
                  <span className="story-panel__location">{chapter.setting}</span>
                </div>

                <div className="story-panel__copy">
                  <div className="story-panel__chapter-label">
                    <span>CHAPTER {chapter.number}</span>
                    <span className="story-panel__rule" />
                  </div>
                  <h2 id={`chapter-title-${chapter.number}`}>{chapter.title}</h2>
                  {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  <blockquote>{chapter.quote}</blockquote>
                  <span className="story-panel__flourish" aria-hidden="true">✳</span>
                </div>
              </article>
            ))}

            <article className="story-panel story-panel--ending" aria-labelledby="story-ending-title">
              <div className="story-ending__content">
                <span className="story-ending__star" aria-hidden="true">✳</span>
                <p className="story-ending__brand">VALTHYRA</p>
                <h2 id="story-ending-title">The Yule Beggar</h2>
                <p className="story-ending__line">Some legends never die.<br />They simply wait for winter to return.</p>
                <button className="replay-link" type="button" onClick={() => scrollToPanel(0)}>
                  <span aria-hidden="true">↶</span> READ THE LEGEND AGAIN
                </button>
                <span className="story-ending__copyright">A TALE FOR THE LONGEST NIGHT</span>
              </div>
            </article>
          </div>

          <div className="parchment__roll parchment__roll--top" aria-hidden="true" />
          <div className="parchment__roll parchment__roll--bottom" aria-hidden="true" />
          <div className="scroll-fire scroll-fire--top" aria-hidden="true" />
          <div className="scroll-fire scroll-fire--bottom" aria-hidden="true" />
          <div className="scroll-fire__sparks" aria-hidden="true" />
          <button
            className="sound-toggle scroll-sound"
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Turn ambient sound off' : 'Turn ambient sound on'}
          >
            <span className={`sound-toggle__icon${soundEnabled ? ' is-on' : ''}`} aria-hidden="true">
              <i /><i /><i />
            </span>
            <span>{soundEnabled ? 'SOUND ON' : 'SOUND OFF'}</span>
          </button>
          <nav className="scroll-controls" aria-label="Scroll through the story">
            <button
              className="scroll-controls__button"
              type="button"
              onClick={() => scrollToPanel(Math.round(storyProgress * (panelCount - 1)) - 1)}
              aria-label="Previous part of the story"
              disabled={storyProgress <= 0.01}
            >
              <span aria-hidden="true">←</span>
            </button>
            <div className="scroll-controls__status">
              <span className="scroll-controls__chapter" aria-live="polite">CHAPTER {activeChapter} <i /> VI</span>
              <span className="scroll-controls__hint">KEEP SCROLLING <b aria-hidden="true">↕</b> THE PARCHMENT UNFURLS <b aria-hidden="true">↔</b></span>
              <span className="scroll-controls__progress" aria-hidden="true">
                <i style={{ transform: `scaleX(${storyProgress})` }} />
              </span>
            </div>
            <button
              className="scroll-controls__button"
              type="button"
              onClick={() => scrollToPanel(Math.round(storyProgress * (panelCount - 1)) + 1)}
              aria-label="Next part of the story"
              disabled={storyProgress >= 0.99}
            >
              <span aria-hidden="true">→</span>
            </button>
          </nav>
          <span className="parchment__roller" aria-hidden="true" />
        </div>
      </section>
    </main>
  )
}

export default App
