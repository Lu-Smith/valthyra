import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { ScrollWorld } from './ScrollWorld'

const chapters = [
  {
    number: 'I',
    title: 'The last night of Yule',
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
    alt: 'A majestic white dragon rising through icy winter clouds',
    paragraphs: [
      'Clouds swallowed the moon. The earth shuddered, and the stranger’s cloak fell away. White scales caught the candlelight; ancient wings unfurled over the rooftops, vast as the night itself.',
      'The beggar was a dragon—an old guardian of winter, who had walked the world for a thousand years, searching for a heart still willing to give.',
    ],
    quote: 'And beneath his shadow, the village remembered the legend.',
  },
  {
    number: 'V',
    title: 'The gift of Yule',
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
    alt: 'Snow-dusted evergreen trees in a quiet winter forest',
    paragraphs: [
      'The dragon vanished into the northern sky. In the snow, Liora found one white feather, which she placed in the hollow of the elder tree.',
      'From that Yule on, the elves left bread, blankets, and candles outside their doors—not for a king, nor a god, nor a dragon, but for the stranger who might need them most.',
      'And when the aurora danced above the forest, the oldest elves still whispered: “Look carefully. The Yule Beggar may be watching.”',
    ],
    quote: 'Some legends are not told to frighten us. They remind us what it means to be human.',
  },
]

const panelCount = chapters.length + 2
const openingScrollStages = 0.9

function App() {
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [storyProgress, setStoryProgress] = useState(0)
  const audioContextRef = useRef<AudioContext | null>(null)
  const ambientGainRef = useRef<GainNode | null>(null)
  const paperNoiseBufferRef = useRef<AudioBuffer | null>(null)
  const soundEnabledRef = useRef(false)
  const settleTimerRef = useRef<number | null>(null)
  const audioProgressRef = useRef({ value: 0, time: 0 })
  const storyRef = useRef<HTMLElement | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const rawStage = storyProgress * (panelCount - 1)
  const openingProgress = Math.max(0, Math.min(1, rawStage / openingScrollStages))
  const journeyProgress = Math.max(
    0,
    Math.min(1, (rawStage - openingScrollStages) / (panelCount - 1 - openingScrollStages)),
  )

  const playPaperSound = useCallback((strength: number, settling = false) => {
    const context = audioContextRef.current
    const buffer = paperNoiseBufferRef.current
    if (!context || context.state === 'closed' || !buffer || !soundEnabledRef.current) return

    const source = context.createBufferSource()
    source.buffer = buffer
    const filter = context.createBiquadFilter()
    filter.type = settling ? 'lowpass' : 'bandpass'
    filter.frequency.value = settling ? 620 : 650 + strength * 1800
    filter.Q.value = settling ? 0.6 : 1.1 + strength
    const volume = context.createGain()
    const now = context.currentTime
    const duration = settling ? 0.24 : 0.1 + strength * 0.13
    volume.gain.setValueAtTime(0.0001, now)
    volume.gain.linearRampToValueAtTime(settling ? 0.26 : 0.2 + strength * 0.45, now + 0.025)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    source.connect(filter)
    filter.connect(volume)
    volume.connect(ambientGainRef.current ?? context.destination)
    source.start(now)
    source.stop(now + duration + 0.03)
  }, [])

  useEffect(() => {
    const updateProgress = () => {
      const story = storyRef.current
      if (story) {
        const storyStart = story.getBoundingClientRect().top + window.scrollY
        const scrollRange = story.offsetHeight - window.innerHeight
        const rawProgress = scrollRange > 0 ? (window.scrollY - storyStart) / scrollRange : 0
        const nextProgress = Math.max(0, Math.min(1, rawProgress))
        const now = performance.now()
        const audioDelta = Math.abs(nextProgress - audioProgressRef.current.value)
        const elapsed = Math.max(16, now - audioProgressRef.current.time)

        setStoryProgress(nextProgress)

        if (audioDelta > 0.00002 && soundEnabledRef.current) {
          const velocity = Math.min(1, (audioDelta / elapsed) * 950)
          playPaperSound(velocity)
          if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current)
          settleTimerRef.current = window.setTimeout(() => playPaperSound(0.12, true), 180)
        }
        audioProgressRef.current = { value: nextProgress, time: now }
      }
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)

    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current)
      void audioContextRef.current?.close()
    }
  }, [playPaperSound])

  const scrollToPanel = (panelIndex: number) => {
    const story = storyRef.current
    if (!story) return

    const storyStart = story.getBoundingClientRect().top + window.scrollY
    const scrollRange = story.offsetHeight - window.innerHeight
    const boundedIndex = Math.max(0, Math.min(panelCount - 1, panelIndex))
    const journeyStage = boundedIndex / (panelCount - 1)
    const targetStage = boundedIndex === 0
      ? 0
      : openingScrollStages + journeyStage * (panelCount - 1 - openingScrollStages)
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.scrollTo({
      top: storyStart + scrollRange * (targetStage / (panelCount - 1)),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  const toggleSound = async () => {
    let context = audioContextRef.current

    if (!context || context.state === 'closed') {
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
      paperNoiseBufferRef.current = noiseBuffer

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
    soundEnabledRef.current = nextEnabled
    ambientGainRef.current?.gain.setTargetAtTime(nextEnabled ? 0.035 : 0, context.currentTime, 0.3)
    setSoundEnabled(nextEnabled)
  }

  const stagePosition = journeyProgress * (panelCount - 1)
  const panelStyle = {
    flex: `0 0 ${100 / panelCount}%`,
    width: `${100 / panelCount}%`,
  }
  const trackOffset = journeyProgress * (panelCount - 1) * 100 / panelCount

  return (
    <main>
      <h1 className="visually-hidden">Valthyra — The Yule Beggar</h1>

      <section
        className="parchment"
        id="story"
        ref={storyRef}
        style={{ height: `${panelCount * 100}svh` }}
        aria-label="The Yule Beggar, an illustrated scroll story"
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
              const currentPanel = Math.round(journeyProgress * (panelCount - 1))
              scrollToPanel(currentPanel + Math.sign(deltaX))
            }
          }}
          onWheel={(event) => {
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
              window.scrollBy({ top: event.deltaX, behavior: 'auto' })
            }
          }}
        >
          <ScrollWorld
            progress={journeyProgress}
            openingProgress={openingProgress}
            panelCount={panelCount}
          />
          <div
            className="parchment__track"
            style={{
              width: `${panelCount * 100}%`,
              transform: `translate3d(-${trackOffset}%, 0, 0)`,
            }}
          >
            <article
              className="story-panel story-panel--cover"
              id="top"
              aria-label="Valthyra, formed from Christmas objects on a parchment scroll"
              style={panelStyle}
            />

            {chapters.map((chapter, index) => {
              const panelIndex = index + 1
              const reveal = Math.max(0, Math.min(1, (stagePosition - panelIndex + 0.3) * 2.5))
              return (
                <article
                  className="story-panel story-panel--chapter"
                  key={chapter.number}
                  aria-labelledby={`chapter-title-${chapter.number}`}
                  style={panelStyle}
                >
                  <div className="story-panel__scene" role="img" aria-label={chapter.alt} />

                  <div className="story-panel__copy" style={{ opacity: reveal }}>
                    <h2 id={`chapter-title-${chapter.number}`}>{chapter.title}</h2>
                    {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    <blockquote>{chapter.quote}</blockquote>
                  </div>
                </article>
              )
            })}

            <article className="story-panel story-panel--ending" aria-labelledby="story-ending-title" style={panelStyle}>
              <div className="story-ending__content">
                <h2 id="story-ending-title">The Yule Beggar</h2>
                <p className="story-ending__line">Some legends never die.<br />They simply wait for winter to return.</p>
                <button className="replay-link" type="button" onClick={() => scrollToPanel(0)}>
                  READ THE LEGEND AGAIN
                </button>
              </div>
            </article>
          </div>

          {journeyProgress > 0.003 && (
            <button
              className="sound-toggle"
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
          )}
        </div>
      </section>
    </main>
  )
}

export default App
