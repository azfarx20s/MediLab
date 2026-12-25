import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, BookOpen, Search, Trophy, Microscope, Activity } from 'lucide-react'
import { FULL_ATLAS_DATA, PEEL_PRESETS } from './data/fullAtlasData'
import heartThoraxData from './data/heartThoraxData.json'
import Scene3D from './components/Scene3D'
import ControlDock from './components/ControlDock'
import StudyOptionsPanel from './components/StudyOptionsPanel'
import SearchModal from './components/SearchModal'
import SpotterSession from './components/SpotterSession'

function loadSavedBestScore() {
  try {
    const raw = localStorage.getItem('medilab_spotter_best_pct_unified')
    return raw ? Number(raw) : null
  } catch {
    return null
  }
}

// Matches Tailwind's lg: breakpoint (1024px) where 3D body becomes sticky beside cards.
// Keeps scroll listeners, blur, and scroll-to-peel completely off phones & portrait tablets.
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => setIsDesktop(e.matches)
    setIsDesktop(mq.matches)
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    }
    mq.addListener(onChange)
    return () => mq.removeListener(onChange)
  }, [])

  return isDesktop
}

function DesktopScrollBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] origin-left z-50"
    />
  )
}

function HeroParallaxContent({ targetRef, children }) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end start'],
  })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 50])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25])

  return (
    <motion.div
      style={{ y: heroY, opacity: heroOpacity }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-3xl"
    >
      {children}
    </motion.div>
  )
}

function LayerPlateCard({
  part,
  index,
  isActive,
  spotterMode,
  onFocusPlate,
  onInspect,
  onOpenMicro,
  registerRef,
}) {
  return (
    <article
      ref={(el) => registerRef(part.id, el)}
      data-index={index}
      data-plate-id={part.id}
      onClick={() => onFocusPlate(part, index)}
      className={`group relative rounded-3xl p-6 sm:p-7 border transition-colors duration-150 cursor-pointer ${
        isActive
          ? 'bg-[#FFFDF8] border-[#1C1917]/40 shadow-sm lg:shadow-[0_22px_50px_-24px_rgba(28,25,23,0.22)] lg:-translate-y-0.5'
          : 'bg-[#FAF6EE] lg:bg-[#FFFDF8]/65 border-[#DFD8CA] lg:hover:bg-[#FFFDF8] lg:hover:border-[#B6AC9A] lg:hover:-translate-y-0.5'
      }`}
    >
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className="w-3 h-3 rounded-full border border-[#1C1917]/15"
            style={{ backgroundColor: part.color }}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063]">
            Plate {String(part.peelOrder).padStart(2, '0')} · {part.system}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#1E3A8A]">
          Peel {Math.round(part.targetPeel * 100)}%
        </span>
      </div>

      <h3 className="font-serif text-2xl sm:text-[30px] font-medium text-[#1C1917] leading-tight tracking-tight mb-2.5 lg:group-hover:text-[#1E3A8A] transition-colors">
        {spotterMode ? `Structure ${String(part.peelOrder).padStart(2, '0')} — Identify` : part.name}
      </h3>

      <p className="text-[14px] leading-relaxed text-[#4C453D] mb-4">
        {spotterMode ? part.spotterHint : part.overview.summary}
      </p>

      <div className="flex flex-wrap items-center gap-2 pt-3.5 border-t border-[#EAE3D7]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onInspect(part, index)
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-xs font-medium transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Study Options</span>
        </button>

        {part.microView === 'skin' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onOpenMicro('skin', part, index)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFDF8] text-xs font-medium transition-colors cursor-pointer"
          >
            <Microscope className="w-3.5 h-3.5" />
            <span>3D Skin Layers</span>
          </button>
        )}

        {part.microView === 'blood' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onOpenMicro('blood', part, index)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-rose-700/10 text-rose-800 hover:bg-rose-700 hover:text-[#FFFDF8] text-xs font-medium transition-colors cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>3D Blood Cells</span>
          </button>
        )}

        <ArrowUpRight className="w-4 h-4 ml-auto text-[#8D8274] lg:group-hover:text-[#1C1917]" />
      </div>
    </article>
  )
}

export default function App() {
  const isDesktop = useIsDesktop()

  const [sex, setSex] = useState('male')
  const [peelAmount, setPeelAmount] = useState(0)
  const [microView, setMicroView] = useState('body')
  const [showHeartCutaway, setShowHeartCutaway] = useState(false)
  const [selectedPart, setSelectedPart] = useState(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSyllabus, setSelectedSyllabus] = useState('All Modules')
  const [spotterMode, setSpotterMode] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [spotterQuizOpen, setSpotterQuizOpen] = useState(false)
  const [bestScorePct, setBestScorePct] = useState(() => loadSavedBestScore())

  const cardRefs = useRef({})
  const heroRef = useRef(null)
  const dissectionRef = useRef(null)
  const lastScrolledIdRef = useRef(null)

  const syllabusModules = useMemo(() => {
    const unique = Array.from(new Set(FULL_ATLAS_DATA.map((item) => item.syllabusTag)))
    return ['All Modules', ...unique]
  }, [])

  const visiblePlates = useMemo(() => {
    if (selectedSyllabus === 'All Modules') return FULL_ATLAS_DATA
    return FULL_ATLAS_DATA.filter((item) => item.syllabusTag === selectedSyllabus)
  }, [selectedSyllabus])

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!spotterQuizOpen) setSearchOpen((prev) => !prev)
        return
      }
      const tag = e.target?.tagName?.toLowerCase()
      const isTyping = tag === 'input' || tag === 'textarea' || e.target?.isContentEditable
      if (e.key === '/' && !isTyping && !searchOpen && !spotterQuizOpen) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleGlobalKey)
    return () => window.removeEventListener('keydown', handleGlobalKey)
  }, [searchOpen, spotterQuizOpen])

  // Sync Peel while scrolling ONLY on desktop (where 3D body sits sticky beside cards).
  // On mobile/tablet this prevents continuous React & WebGL re-renders while swiping.
  useEffect(() => {
    if (!isDesktop || spotterQuizOpen || selectedPart || microView !== 'body' || showHeartCutaway) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length === 0) return

        const targetId = visible[0].target.getAttribute('data-plate-id')
        if (!targetId || targetId === lastScrolledIdRef.current) return
        const realIdx = FULL_ATLAS_DATA.findIndex((p) => p.id === targetId)
        if (realIdx === -1) return

        lastScrolledIdRef.current = targetId
        setActiveIndex(realIdx)
        setPeelAmount(FULL_ATLAS_DATA[realIdx].targetPeel)
      },
      { rootMargin: '-34% 0px -42% 0px', threshold: [0.25, 0.5, 0.75] }
    )

    visiblePlates.forEach((part) => {
      const el = cardRefs.current[part.id]
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [isDesktop, visiblePlates, spotterQuizOpen, selectedPart, microView, showHeartCutaway])

  const scrollToPlate = (part) => {
    setMicroView('body')
    setShowHeartCutaway(false)
    const idx = FULL_ATLAS_DATA.findIndex((p) => p.id === part.id)
    if (idx !== -1) setActiveIndex(idx)
    setPeelAmount(part.targetPeel)
    setSelectedPart(part)
    const el = cardRefs.current[part.id]
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleSelectSearchResult = (part) => {
    setSearchOpen(false)
    setMicroView('body')
    setShowHeartCutaway(false)
    setSelectedSyllabus('All Modules')
    const idx = FULL_ATLAS_DATA.findIndex((p) => p.id === part.id)
    if (idx !== -1) setActiveIndex(idx)
    setPeelAmount(part.targetPeel)
    setSelectedPart(part)
    setTimeout(() => {
      cardRefs.current[part.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  const handleSelectPreset = (preset) => {
    setMicroView('body')
    setShowHeartCutaway(false)
    setPeelAmount(preset.peel)
    const match = FULL_ATLAS_DATA.find((p) => p.peelOrder === preset.order)
    if (match) {
      const idx = FULL_ATLAS_DATA.findIndex((p) => p.id === match.id)
      setActiveIndex(idx)
    }
  }

  const handleOpenMicro = (view, part = null, idx = null) => {
    setShowHeartCutaway(false)
    setMicroView(view)
    if (part) {
      setSelectedPart(part)
      if (idx !== null) setActiveIndex(idx)
    }
    dissectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleStartSpotterQuiz = () => {
    setSearchOpen(false)
    setMicroView('body')
    setShowHeartCutaway(false)
    setSelectedPart(null)
    setSpotterMode(true)
    setSpotterQuizOpen(true)
    dissectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCloseSpotterQuiz = () => {
    setSpotterQuizOpen(false)
    setSpotterMode(false)
    setSelectedPart(null)
  }

  const handleFocusStation = useCallback((part) => {
    const idx = FULL_ATLAS_DATA.findIndex((p) => p.id === part.id)
    if (idx !== -1) setActiveIndex(idx)
    setMicroView('body')
    setShowHeartCutaway(false)
    setPeelAmount(part.targetPeel)
    setSelectedPart(part)
  }, [])

  const handleReset = () => {
    lastScrolledIdRef.current = null
    setSelectedPart(null)
    setSelectedSyllabus('All Modules')
    setMicroView('body')
    setShowHeartCutaway(false)
    setPeelAmount(0)
    setActiveIndex(0)
    setSearchOpen(false)
    setSpotterQuizOpen(false)
    setSpotterMode(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const heroContent = (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#1E3A8A] mb-4">
        Complete Layered Dissection · Skin to Skeleton
      </p>
      <h1 className="font-serif text-5xl sm:text-7xl font-normal tracking-tight leading-[1.02] text-[#1C1917]">
        One body, <span className="italic text-[#1E3A8A]">peeled layer</span> by layer.
      </h1>
      <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#574F45] max-w-xl">
        Peel smoothly from outer skin and fascia through muscles, pulsing blood vessels and red blood cells, golden nerves, beating organs, and ivory bone — in male or female form.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <a
          href="#dissection"
          className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-sm font-medium transition-colors"
        >
          <span>Start Peeling</span>
          <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
        </a>
        <button
          type="button"
          onClick={() => handleOpenMicro('skin')}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-[#CFC6B6] bg-[#FFFDF8] hover:border-[#1E3A8A] text-sm font-medium text-[#1C1917] cursor-pointer transition-colors"
        >
          <Microscope className="w-4 h-4 text-[#1E3A8A]" />
          <span>Skin Cross-Section</span>
        </button>
        <button
          type="button"
          onClick={() => handleOpenMicro('blood')}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-[#CFC6B6] bg-[#FFFDF8] hover:border-rose-700 text-sm font-medium text-[#1C1917] cursor-pointer transition-colors"
        >
          <Activity className="w-4 h-4 text-rose-700" />
          <span>Blood Cells</span>
        </button>
      </div>
    </>
  )

  return (
    <div className="atlas-paper min-h-svh w-full overflow-x-clip text-[#1C1917]">
      {isDesktop && <DesktopScrollBar />}

      {/* Solid on mobile/tablet to prevent Safari & Chrome backdrop-blur flashing */}
      <header className="sticky top-0 z-30 bg-[#F6F2EA] lg:bg-[#F6F2EA]/88 lg:backdrop-blur-md border-b border-[#E2DACD]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-baseline gap-2.5 cursor-pointer group shrink-0"
          >
            <span className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
              MediLab
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063] hidden sm:inline">
              Interactive Human Anatomy Atlas
            </span>
          </button>

          <nav className="flex items-center gap-2 sm:gap-3.5 text-xs font-medium text-[#4C453D]">
            <a href="#dissection" className="editorial-link hover:text-[#1C1917] hidden md:inline">
              Atlas
            </a>
            <a href="#index" className="editorial-link hover:text-[#1C1917] hidden md:inline">
              Index
            </a>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              disabled={spotterQuizOpen}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#D8CFC0] text-[#4C453D] hover:border-[#1C1917] hover:text-[#1C1917] transition-colors cursor-pointer disabled:opacity-40"
            >
              <Search className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="font-mono text-[10px] text-[#7A7063] bg-[#F1ECE2] px-1.5 py-0.5 rounded hidden lg:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleStartSpotterQuiz}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E3A8A] text-[#FFFDF8] hover:bg-[#1C1917] transition-colors cursor-pointer shrink-0"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>OSPE Quiz</span>
              {bestScorePct !== null && (
                <span className="font-mono text-[10px] bg-white/15 px-1.5 py-0.5 rounded-full hidden sm:inline">
                  {bestScorePct}%
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (spotterQuizOpen) handleCloseSpotterQuiz()
                else setSpotterMode((prev) => !prev)
              }}
              className={`px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer shrink-0 hidden sm:inline-flex ${
                spotterMode
                  ? 'bg-[#1C1917] text-[#FFFDF8] border-[#1C1917]'
                  : 'border-[#CFC6B6] text-[#1C1917] hover:border-[#1C1917]'
              }`}
            >
              {spotterMode ? 'Exit Blind' : 'Hide Labels'}
            </button>
          </nav>
        </div>
      </header>

      {/* Editorial Hero */}
      <section
        ref={heroRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-18 sm:pb-12"
      >
        {isDesktop ? (
          <HeroParallaxContent targetRef={heroRef}>{heroContent}</HeroParallaxContent>
        ) : (
          <div className="max-w-3xl">{heroContent}</div>
        )}

        <div className="mt-12 pt-5 border-t border-[#E0D8CA] flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063] mr-2">
            Filter
          </span>
          {syllabusModules.map((mod) => (
            <button
              type="button"
              key={mod}
              onClick={() => setSelectedSyllabus(mod)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedSyllabus === mod
                  ? 'bg-[#1E3A8A] text-[#FFFDF8]'
                  : 'bg-[#FFFDF8] text-[#4C453D] border border-[#DDD5C7] hover:border-[#1C1917]'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </section>

      {/* Main Split Stage: Cards on Left, Unobstructed 3D Body on Right */}
      <section
        id="dissection"
        ref={dissectionRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 pb-24 scroll-mt-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
          <div className="lg:col-span-5 space-y-5 order-2 lg:order-1 pb-24">
            {visiblePlates.map((part) => {
              const realIdx = FULL_ATLAS_DATA.findIndex((p) => p.id === part.id)
              return (
                <LayerPlateCard
                  key={part.id}
                  part={part}
                  index={realIdx}
                  isActive={activeIndex === realIdx}
                  spotterMode={spotterMode}
                  registerRef={(id, el) => {
                    cardRefs.current[id] = el
                  }}
                  onFocusPlate={(p, idx) => {
                    setMicroView('body')
                    setShowHeartCutaway(false)
                    setActiveIndex(idx)
                    setPeelAmount(p.targetPeel)
                  }}
                  onInspect={(p, idx) => {
                    setActiveIndex(idx)
                    setPeelAmount(p.targetPeel)
                    setSelectedPart(p)
                  }}
                  onOpenMicro={handleOpenMicro}
                />
              )
            })}
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-20 h-[58svh] min-h-100 max-h-145 lg:max-h-none lg:h-[calc(100vh-8.2rem)] order-1 lg:order-2">
            <Scene3D
              data={FULL_ATLAS_DATA}
              heartData={heartThoraxData}
              peelAmount={peelAmount}
              sex={sex}
              microView={microView}
              showHeartCutaway={showHeartCutaway}
              onExitHeartCutaway={() => setShowHeartCutaway(false)}
              selectedPart={selectedPart}
              spotterMode={spotterMode}
              onSelect={(part) => {
                if (spotterQuizOpen) return
                const idx = FULL_ATLAS_DATA.findIndex((p) => p.id === part.id)
                if (idx !== -1) setActiveIndex(idx)
                setSelectedPart(part)
              }}
              onClearSelection={() => {
                if (!spotterQuizOpen) setSelectedPart(null)
              }}
            />
          </div>
        </div>
      </section>

      {/* Complete Plate Index */}
      <section id="index" className="border-t border-[#E0D8CA] bg-[#EFE9DD] lg:bg-[#EFE9DD]/55 py-18 pb-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A7063] mb-2">
              Complete Atlas Reference
            </p>
            <h2 className="font-serif text-4xl font-normal text-[#1C1917]">Layer & Bone Index</h2>
          </div>

          <div className="divide-y divide-[#D9D0C1] border-y border-[#D9D0C1]">
            {FULL_ATLAS_DATA.map((part) => (
              <button
                type="button"
                key={part.id}
                onClick={() => scrollToPlate(part)}
                className="group w-full py-4.5 flex items-center gap-4 text-left lg:hover:bg-[#FFFDF8]/75 px-3 -mx-3 rounded-xl transition-colors cursor-pointer"
              >
                <span className="font-mono text-xs text-[#7A7063] w-8 shrink-0">
                  {String(part.peelOrder).padStart(2, '0')}
                </span>
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-[#1C1917]/15"
                  style={{ backgroundColor: part.color }}
                />
                <span className="font-serif text-xl sm:text-2xl text-[#1C1917] flex-1">
                  {spotterMode ? 'Unlabeled Structure' : part.name}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A7063] hidden md:inline">
                  {part.overview.depth}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#8D8274] lg:group-hover:text-[#1E3A8A] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Floating Peel Dock */}
      {!spotterQuizOpen && (
        <ControlDock
          presets={PEEL_PRESETS}
          peelAmount={peelAmount}
          setPeelAmount={(v) => {
            setMicroView('body')
            setShowHeartCutaway(false)
            setPeelAmount(v)
          }}
          sex={sex}
          onChangeSex={setSex}
          microView={microView}
          onChangeMicroView={(view) => {
            setShowHeartCutaway(false)
            setMicroView(view)
            dissectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
          onSelectPreset={handleSelectPreset}
          onReset={handleReset}
        />
      )}

      {/* Left-Docked OSPE Spotter Quiz */}
      <AnimatePresence>
        {spotterQuizOpen && (
          <SpotterSession
            key="ospe-spotter-unified"
            regionId="unified"
            allData={FULL_ATLAS_DATA}
            poolData={visiblePlates}
            syllabusLabel={selectedSyllabus}
            onFocusStation={handleFocusStation}
            onReviewPart={(part) => {
              handleCloseSpotterQuiz()
              scrollToPlate(part)
            }}
            onBestScoreChange={setBestScorePct}
            onClose={handleCloseSpotterQuiz}
          />
        )}
      </AnimatePresence>

      {/* Search Palette */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        data={FULL_ATLAS_DATA}
        spotterMode={spotterMode}
        onDisableSpotter={() => setSpotterMode(false)}
        onSelectResult={handleSelectSearchResult}
      />

      {/* Left-Side Study Options Panel */}
      <StudyOptionsPanel
        part={spotterQuizOpen ? null : selectedPart}
        sex={sex}
        spotterMode={spotterMode}
        onOpenMicroView={(view) => handleOpenMicro(view)}
        onOpenHeartCutaway={() => {
          setMicroView('body')
          setShowHeartCutaway(true)
          dissectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }}
        onClose={() => setSelectedPart(null)}
      />
    </div>
  )
}