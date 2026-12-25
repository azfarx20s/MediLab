import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Focus, BookOpen, Search, Trophy } from 'lucide-react'
import { REGIONS } from './data/regions'
import Scene3D from './components/Scene3D'
import ControlDock from './components/ControlDock'
import StudyDrawer from './components/StudyDrawer'
import StudyOptionsPanel from './components/StudyOptionsPanel'
import SearchModal from './components/SearchModal'
import SpotterSession from './components/SpotterSession'

function getPresetPeelForOrder(order, total) {
  if (order <= 1) return 0
  return Number(Math.min(0.86, (order - 1) / total + 0.006).toFixed(2))
}

function loadSavedBestScore(regionId) {
  try {
    const raw = localStorage.getItem(`medilab_spotter_best_pct_${regionId}`)
    return raw ? Number(raw) : null
  } catch {
    return null
  }
}

function LayerPlateCard({
  part,
  displayName,
  isFullBody,
  index,
  isActive,
  spotterMode,
  onFocusPlate,
  onInspect,
  onIsolate,
  registerRef,
}) {
  return (
    <motion.article
      ref={(el) => registerRef(part.id, el)}
      data-index={index}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onFocusPlate(part, index)}
      className={`group relative rounded-3xl p-7 sm:p-8 border transition-all duration-300 cursor-pointer ${
        isActive
          ? 'bg-[#FFFDF8] border-[#1C1917]/40 shadow-[0_22px_50px_-24px_rgba(28,25,23,0.22)] -translate-y-0.5'
          : 'bg-[#FFFDF8]/60 border-[#DFD8CA] hover:bg-[#FFFDF8] hover:border-[#B6AC9A] hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(28,25,23,0.16)]'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span
            className="w-3.5 h-3.5 rounded-full border border-[#1C1917]/15 transition-transform duration-300 group-hover:scale-125"
            style={{ backgroundColor: part.color }}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A7063]">
            Plate 0{part.peelOrder} · {part.system}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#1E3A8A]">
          {part.syllabusTag.split('·')[0].trim()}
        </span>
      </div>

      <h3 className="font-serif text-3xl sm:text-[32px] font-medium text-[#1C1917] leading-tight tracking-tight mb-3 transition-colors duration-200 group-hover:text-[#1E3A8A]">
        {spotterMode ? `Region 0${part.peelOrder} — Identify` : displayName}
      </h3>

      <p className="text-[14.5px] leading-relaxed text-[#4C453D] mb-5">
        {spotterMode ? part.spotterHint : part.overview.summary}
      </p>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-[#F1ECE2] text-[#574F45]">
          {part.overview.depth}
        </span>
        <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-[#F1ECE2] text-[#574F45]">
          {part.layers.length} {isFullBody ? 'Key Points' : 'Sub-layers'} · {part.viva.length} Viva Qs
        </span>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-[#EAE3D7]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onInspect(part, index)
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-xs font-medium transition-colors duration-200 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{isFullBody ? 'Study Options' : 'Open Notes'}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onIsolate(part, index)
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-transparent border border-[#CFC6B6] text-[#1C1917] hover:border-[#1C1917] text-xs font-medium transition-colors duration-200 cursor-pointer"
        >
          <Focus className="w-3.5 h-3.5" />
          <span>{isFullBody ? 'Focus' : 'Isolate'}</span>
        </button>

        <ArrowUpRight className="w-4 h-4 ml-auto text-[#8D8274] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1C1917]" />
      </div>
    </motion.article>
  )
}

export default function App() {
  const [regionId, setRegionId] = useState(REGIONS[0].id)
  const [showSkeleton, setShowSkeleton] = useState(true)
  const [sex, setSex] = useState('male')
  const [selectedPart, setSelectedPart] = useState(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSyllabus, setSelectedSyllabus] = useState('All Modules')
  const [isolated, setIsolated] = useState(false)
  const [peelAmount, setPeelAmount] = useState(0)
  const [spotterMode, setSpotterMode] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [spotterQuizOpen, setSpotterQuizOpen] = useState(false)
  const [bestScorePct, setBestScorePct] = useState(() =>
    loadSavedBestScore(REGIONS[0].id)
  )

  const cardRefs = useRef({})
  const heroRef = useRef(null)
  const dissectionRef = useRef(null)

  const activeRegion = useMemo(
    () => REGIONS.find((r) => r.id === regionId) || REGIONS[0],
    [regionId]
  )
  const isFullBody = activeRegion.mode === 'full-body'

  const regionData = useMemo(() => {
    if (!isFullBody) return activeRegion.data
    const viewName = showSkeleton ? 'skeleton' : 'body'
    return activeRegion.data.filter((part) => part.views.includes(viewName))
  }, [activeRegion, isFullBody, showSkeleton])

  // Clear Abdomen safely when toggling Body -> Skeleton
  useEffect(() => {
    if (selectedPart && !regionData.some((p) => p.id === selectedPart.id)) {
      setSelectedPart(null)
      setIsolated(false)
    }
  }, [regionData, selectedPart])

  const getDisplayName = useCallback(
    (part) =>
      isFullBody && !showSkeleton && part.bodyName ? part.bodyName : part.name,
    [isFullBody, showSkeleton]
  )

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroY = useTransform(heroProgress, [0, 1], [0, 56])
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.2])

  const syllabusModules = useMemo(() => {
    const unique = Array.from(new Set(regionData.map((item) => item.syllabusTag)))
    return ['All Modules', ...unique]
  }, [regionData])

  const visiblePlates = useMemo(() => {
    if (selectedSyllabus === 'All Modules') return regionData
    return regionData.filter((item) => item.syllabusTag === selectedSyllabus)
  }, [regionData, selectedSyllabus])

  useEffect(() => {
    if (selectedSyllabus !== 'All Modules' && !syllabusModules.includes(selectedSyllabus)) {
      setSelectedSyllabus('All Modules')
    }
  }, [syllabusModules, selectedSyllabus])

  const handleSwitchRegion = (nextId) => {
    if (nextId === regionId) return
    cardRefs.current = {}
    setRegionId(nextId)
    setSelectedPart(null)
    setActiveIndex(0)
    setSelectedSyllabus('All Modules')
    setIsolated(false)
    setPeelAmount(0)
    setSpotterMode(false)
    setSpotterQuizOpen(false)
    setSearchOpen(false)
    setBestScorePct(loadSavedBestScore(nextId))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!spotterQuizOpen) setSearchOpen((prev) => !prev)
        return
      }
      const tag = e.target?.tagName?.toLowerCase()
      const isTyping =
        tag === 'input' || tag === 'textarea' || e.target?.isContentEditable
      if (e.key === '/' && !isTyping && !searchOpen && !spotterQuizOpen) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleGlobalKey)
    return () => window.removeEventListener('keydown', handleGlobalKey)
  }, [searchOpen, spotterQuizOpen])

  useEffect(() => {
    if (spotterQuizOpen) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible.length === 0) return
        const targetId = visible[0].target.getAttribute('data-plate-id')
        const realIdx = regionData.findIndex((p) => p.id === targetId)
        if (realIdx === -1) return

        setActiveIndex(realIdx)
        if (!isFullBody && !isolated) {
          setPeelAmount(
            getPresetPeelForOrder(regionData[realIdx].peelOrder, regionData.length)
          )
        }
      },
      {
        rootMargin: '-32% 0px -42% 0px',
        threshold: [0.2, 0.45, 0.7],
      }
    )

    visiblePlates.forEach((part) => {
      const el = cardRefs.current[part.id]
      if (el) {
        el.setAttribute('data-plate-id', part.id)
        observer.observe(el)
      }
    })

    return () => observer.disconnect()
  }, [regionData, visiblePlates, isolated, spotterQuizOpen, isFullBody])

  const scrollToPlate = (part) => {
    const realIdx = regionData.findIndex((p) => p.id === part.id)
    if (realIdx !== -1) {
      setActiveIndex(realIdx)
      if (!isFullBody) {
        setPeelAmount(getPresetPeelForOrder(part.peelOrder, regionData.length))
      } else {
        setSelectedPart(part)
      }
    }
    const el = cardRefs.current[part.id]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleSelectSearchResult = (part, shouldIsolate) => {
    setSearchOpen(false)
    const realIdx = regionData.findIndex((p) => p.id === part.id)
    const needsResetFilter =
      selectedSyllabus !== 'All Modules' && part.syllabusTag !== selectedSyllabus

    if (needsResetFilter) {
      setSelectedSyllabus('All Modules')
    }
    if (realIdx !== -1) {
      setActiveIndex(realIdx)
    }
    if (!isFullBody) {
      setPeelAmount(getPresetPeelForOrder(part.peelOrder, regionData.length))
    }
    setSelectedPart(part)
    setIsolated(shouldIsolate)

    setTimeout(
      () => {
        const el = cardRefs.current[part.id]
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      },
      needsResetFilter ? 90 : 20
    )
  }

  const handleSelectPreset = (preset) => {
    const idx = regionData.findIndex((p) => p.peelOrder === preset.order)
    if (idx !== -1) {
      setActiveIndex(idx)
    }
    setIsolated(false)
    setPeelAmount(preset.peel)
  }

  const handleStartSpotterQuiz = () => {
    setSearchOpen(false)
    setSpotterMode(true)
    setSpotterQuizOpen(true)
    dissectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCloseSpotterQuiz = () => {
    setSpotterQuizOpen(false)
    setIsolated(false)
    setSelectedPart(null)
    setSpotterMode(false)
  }

  const handleFocusStation = useCallback(
    (part) => {
      const idx = regionData.findIndex((p) => p.id === part.id)
      if (idx !== -1) {
        setActiveIndex(idx)
      }
      setSelectedPart(part)
      setIsolated(true)
      if (!isFullBody) {
        setPeelAmount(getPresetPeelForOrder(part.peelOrder, regionData.length))
      }
    },
    [regionData, isFullBody]
  )

  const handleReviewFromQuiz = (part) => {
    setSpotterQuizOpen(false)
    setSpotterMode(false)
    setIsolated(false)
    const idx = regionData.findIndex((p) => p.id === part.id)
    if (idx !== -1) {
      setActiveIndex(idx)
    }
    if (!isFullBody) {
      setPeelAmount(getPresetPeelForOrder(part.peelOrder, regionData.length))
    }
    setSelectedPart(part)
    const el = cardRefs.current[part.id]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleReset = () => {
    setSelectedPart(null)
    setSelectedSyllabus('All Modules')
    setIsolated(false)
    setPeelAmount(0)
    setActiveIndex(0)
    setSearchOpen(false)
    setSpotterQuizOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activePlate = selectedPart || regionData[activeIndex] || regionData[0]

  const handleToggleIsolate = () => {
    if (!isolated && !selectedPart && activePlate) {
      setSelectedPart(activePlate)
      setIsolated(true)
    } else {
      setIsolated((prev) => !prev)
    }
  }

  return (
    <div className="atlas-paper min-h-screen w-full overflow-x-clip text-[#1C1917]">
      {/* Scroll-Linked Top Progress Line */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] origin-left z-50"
      />

      {/* Minimal Sticky Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#F6F2EA]/85 backdrop-blur-md border-b border-[#E2DACD]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-baseline gap-2.5 cursor-pointer group shrink-0"
            >
              <span className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                MediLab
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063] hidden xl:inline">
                {activeRegion.volume}
              </span>
            </button>

            {/* Compact Region Switcher */}
            <div className="hidden md:flex items-center p-0.5 rounded-full bg-[#EFE9DD] border border-[#DDD5C7]">
              {REGIONS.map((region) => {
                const isActive = region.id === regionId
                return (
                  <button
                    type="button"
                    key={region.id}
                    onClick={() => handleSwitchRegion(region.id)}
                    className={`relative px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                      isActive ? 'text-[#FFFDF8]' : 'text-[#574F45] hover:text-[#1C1917]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navRegionPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#1C1917]"
                      />
                    )}
                    <span className="relative z-10">{region.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <nav className="flex items-center gap-2 sm:gap-3.5 text-xs font-medium text-[#4C453D]">
            <a
              href="#dissection"
              className="editorial-link hover:text-[#1C1917] hidden lg:inline"
            >
              {isFullBody ? 'Atlas' : 'Dissection'}
            </a>
            <a
              href="#index"
              className="editorial-link hover:text-[#1C1917] hidden lg:inline"
            >
              Index
            </a>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              disabled={spotterQuizOpen}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#D8CFC0] text-[#4C453D] hover:border-[#1C1917] hover:text-[#1C1917] transition-colors duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Search className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="font-mono text-[10px] text-[#7A7063] bg-[#F1ECE2] px-1.5 py-0.5 rounded hidden xl:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleStartSpotterQuiz}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E3A8A] text-[#FFFDF8] hover:bg-[#1C1917] transition-colors duration-200 cursor-pointer shrink-0"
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
                if (spotterQuizOpen) {
                  handleCloseSpotterQuiz()
                } else {
                  setSpotterMode((prev) => !prev)
                }
              }}
              className={`px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer shrink-0 hidden sm:inline-flex ${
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

      {/* Editorial Hero Section */}
      <section
        ref={heroRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-12 sm:pt-20 sm:pb-14"
      >
        <motion.div
          key={activeRegion.id}
          style={{ y: heroY, opacity: heroOpacity }}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          {/* Mobile / Tablet Region Switcher */}
          <div className="inline-flex md:hidden items-center p-0.5 mb-6 rounded-full bg-[#EFE9DD] border border-[#DDD5C7]">
            {REGIONS.map((region) => {
              const isActive = region.id === regionId
              return (
                <button
                  type="button"
                  key={region.id}
                  onClick={() => handleSwitchRegion(region.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1C1917] text-[#FFFDF8]'
                      : 'text-[#574F45] hover:text-[#1C1917]'
                  }`}
                >
                  {region.label}
                </button>
              )
            })}
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#1E3A8A] mb-5">
            {activeRegion.eyebrow}
          </p>
          <h1 className="font-serif text-5xl sm:text-7xl font-normal tracking-tight leading-[1.02] text-[#1C1917]">
            {activeRegion.heroTitleBefore}{' '}
            <span className="italic text-[#1E3A8A]">{activeRegion.heroHighlight}</span>{' '}
            {activeRegion.heroTitleAfter}
          </h1>
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#574F45] max-w-xl">
            {activeRegion.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#dissection"
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-sm font-medium transition-colors duration-200"
            >
              <span>{isFullBody ? 'Explore Body' : 'Begin Dissection'}</span>
              <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={handleStartSpotterQuiz}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#1E3A8A]/35 bg-[#1E3A8A]/5 hover:bg-[#1E3A8A] hover:text-[#FFFDF8] text-sm font-medium text-[#1E3A8A] transition-colors duration-200 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Start OSPE Spotter</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#CFC6B6] bg-[#FFFDF8]/70 hover:bg-[#FFFDF8] hover:border-[#1C1917] text-sm font-medium text-[#1C1917] transition-colors duration-200 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Find a Structure</span>
            </button>
          </div>
        </motion.div>

        {/* Minimal Syllabus Filter Strip */}
        <div className="mt-14 pt-6 border-t border-[#E0D8CA] flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063] mr-2">
            Syllabus Filter
          </span>
          {syllabusModules.map((mod) => {
            const active = selectedSyllabus === mod
            return (
              <button
                type="button"
                key={mod}
                onClick={() => setSelectedSyllabus(mod)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#1E3A8A] text-[#FFFDF8] shadow-sm'
                    : 'bg-[#FFFDF8] text-[#4C453D] border border-[#DDD5C7] hover:border-[#1C1917] hover:text-[#1C1917]'
                }`}
              >
                {mod}
              </button>
            )
          })}
        </div>
      </section>

      {/* Scroll-Driven Atlas Stage */}
      <section
        id="dissection"
        ref={dissectionRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 pb-28 scroll-mt-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1 pb-24">
            {visiblePlates.map((part) => {
              const realIdx = regionData.findIndex((p) => p.id === part.id)
              return (
                <LayerPlateCard
                  key={`${regionId}-${part.id}`}
                  part={part}
                  displayName={getDisplayName(part)}
                  isFullBody={isFullBody}
                  index={realIdx}
                  isActive={activeIndex === realIdx}
                  spotterMode={spotterMode}
                  registerRef={(id, el) => {
                    cardRefs.current[id] = el
                  }}
                  onFocusPlate={(p, idx) => {
                    setActiveIndex(idx)
                    if (!isFullBody) {
                      setPeelAmount(getPresetPeelForOrder(p.peelOrder, regionData.length))
                    } else {
                      setSelectedPart(p)
                    }
                  }}
                  onInspect={(p, idx) => {
                    setActiveIndex(idx)
                    setSelectedPart(p)
                  }}
                  onIsolate={(p, idx) => {
                    setActiveIndex(idx)
                    setSelectedPart(p)
                    setIsolated(true)
                  }}
                />
              )
            })}
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-20 h-[56svh] min-h-95 max-h-140 lg:max-h-none lg:h-[calc(100vh-8.5rem)] order-1 lg:order-2">
            <Scene3D
              regionId={activeRegion.id}
              regionMode={activeRegion.mode}
              showSkeleton={showSkeleton}
              sex={sex}
              cameraPosition={activeRegion.cameraPosition}
              cameraTarget={activeRegion.cameraTarget}
              defaultModelUrl={activeRegion.defaultModelUrl}
              data={regionData}
              selectedPart={selectedPart}
              activePlate={activePlate}
              isolated={isolated}
              peelAmount={peelAmount}
              spotterMode={spotterMode}
              onSelect={(part) => {
                if (spotterQuizOpen) return
                const idx = regionData.findIndex((p) => p.id === part.id)
                if (idx !== -1) setActiveIndex(idx)
                setSelectedPart(part)
              }}
              onClearSelection={() => {
                if (spotterQuizOpen) return
                setSelectedPart(null)
                setIsolated(false)
              }}
            />
          </div>
        </div>
      </section>

      {/* Bottom Typographic Specimen Index */}
      <section
        id="index"
        className="border-t border-[#E0D8CA] bg-[#EFE9DD]/55 py-20 pb-36"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A7063] mb-2">
                {activeRegion.label} · Complete Reference
              </p>
              <h2 className="font-serif text-4xl font-normal text-[#1C1917]">
                Plate Index
              </h2>
            </div>
            <p className="text-xs text-[#6B6257] max-w-xs">
              {isFullBody
                ? 'Select any region row to jump straight to it on the floating figure and choose what to study.'
                : 'Select any anatomical row to jump straight to its depth and peel away outer layers.'}
            </p>
          </div>

          <div className="divide-y divide-[#D9D0C1] border-y border-[#D9D0C1]">
            {regionData.map((part) => (
              <button
                type="button"
                key={part.id}
                onClick={() => scrollToPlate(part)}
                className="group w-full py-5 flex items-center gap-4 sm:gap-6 text-left hover:bg-[#FFFDF8]/70 px-3 -mx-3 rounded-xl transition-colors duration-200 cursor-pointer"
              >
                <span className="font-mono text-xs text-[#7A7063] w-8 shrink-0">
                  0{part.peelOrder}
                </span>
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-[#1C1917]/15 transition-transform duration-200 group-hover:scale-125"
                  style={{ backgroundColor: part.color }}
                />
                <span className="font-serif text-xl sm:text-2xl text-[#1C1917] flex-1 group-hover:translate-x-1 transition-transform duration-200">
                  {spotterMode ? 'Unlabeled Structure' : getDisplayName(part)}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7063] hidden md:inline">
                  {part.overview.depth}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#8D8274] group-hover:text-[#1E3A8A] transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Floating Lab Controls */}
      {!spotterQuizOpen && (
        <ControlDock
          regionMode={activeRegion.mode}
          showSkeleton={showSkeleton}
          onToggleSkeleton={() => setShowSkeleton((v) => !v)}
          sex={sex}
          onChangeSex={setSex}
          presets={activeRegion.presets}
          peelAmount={peelAmount}
          setPeelAmount={setPeelAmount}
          isolated={isolated}
          onToggleIsolate={handleToggleIsolate}
          spotterMode={spotterMode}
          setSpotterMode={setSpotterMode}
          selectedPart={selectedPart || activePlate}
          onSelectPreset={handleSelectPreset}
          onReset={handleReset}
        />
      )}

      {/* Docked Left-Side OSPE Spotter Quiz Session */}
      <AnimatePresence>
        {spotterQuizOpen && (
          <SpotterSession
            key={`ospe-spotter-${regionId}`}
            regionId={regionId}
            allData={regionData}
            poolData={visiblePlates}
            syllabusLabel={selectedSyllabus}
            onFocusStation={handleFocusStation}
            onReviewPart={handleReviewFromQuiz}
            onBestScoreChange={setBestScorePct}
            onClose={handleCloseSpotterQuiz}
          />
        )}
      </AnimatePresence>

      {/* Smart Search-to-Focus Command Palette */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        data={regionData}
        spotterMode={spotterMode}
        onDisableSpotter={() => setSpotterMode(false)}
        onSelectResult={handleSelectSearchResult}
      />

      {/* Right Study Drawer: Options Picker for Whole Body, Monograph Drawer for Heart & Thorax */}
      {isFullBody ? (
        <StudyOptionsPanel
          part={spotterQuizOpen ? null : selectedPart}
          showSkeleton={showSkeleton}
          sex={sex}
          spotterMode={spotterMode}
          onClose={() => {
            setSelectedPart(null)
            setIsolated(false)
          }}
        />
      ) : (
        <StudyDrawer
          part={spotterQuizOpen ? null : selectedPart}
          spotterMode={spotterMode}
          onClose={() => {
            setSelectedPart(null)
            setIsolated(false)
          }}
        />
      )}
    </div>
  )
}