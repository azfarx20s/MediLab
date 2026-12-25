import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  X,
  Timer,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  BookOpen,
} from 'lucide-react'

const STATION_SECONDS = 30

function bestScoreKeyFor(regionId) {
  return `medilab_spotter_best_pct_${regionId}`
}

function shuffle(items) {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildStations(allParts, poolParts) {
  const source = poolParts.length > 0 ? poolParts : allParts
  return shuffle(source).map((part) => {
    const distractors = shuffle(
      allParts.filter((candidate) => candidate.id !== part.id)
    ).slice(0, 3)

    return {
      part,
      options: shuffle([part, ...distractors]),
    }
  })
}

function readBestScore(regionId) {
  try {
    const raw = localStorage.getItem(bestScoreKeyFor(regionId))
    return raw ? Number(raw) : null
  } catch {
    return null
  }
}

function saveBestScore(regionId, pct) {
  try {
    const prev = readBestScore(regionId)
    if (prev === null || pct > prev) {
      localStorage.setItem(bestScoreKeyFor(regionId), String(pct))
      return pct
    }
    return prev
  } catch {
    return pct
  }
}

export default function SpotterSession({
  regionId = 'skin-to-bone',
  allData,
  poolData,
  syllabusLabel,
  onFocusStation,
  onReviewPart,
  onBestScoreChange,
  onClose,
}) {
  const [stations, setStations] = useState(() => buildStations(allData, poolData))
  const [index, setIndex] = useState(0)
  const [timerEnabled, setTimerEnabled] = useState(true)
  const [timeLeft, setTimeLeft] = useState(STATION_SECONDS)
  const [showHint, setShowHint] = useState(false)
  const [pickedId, setPickedId] = useState(null)
  const [timedOut, setTimedOut] = useState(false)
  const [results, setResults] = useState([])
  const [phase, setPhase] = useState('active')
  const [bestPct, setBestPct] = useState(() => readBestScore(regionId))

  const currentStation = stations[index]
  const isAnswered = pickedId !== null || timedOut
  const correctCount = results.filter((r) => r.correct).length

  useEffect(() => {
    if (phase === 'active' && currentStation) {
      onFocusStation(currentStation.part)
    }
  }, [phase, currentStation, onFocusStation])

  useEffect(() => {
    if (phase !== 'active' || !timerEnabled || isAnswered || !currentStation) {
      return undefined
    }

    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          setTimedOut(true)
          setResults((curr) => {
            if (curr.some((r) => r.part.id === currentStation.part.id)) {
              return curr
            }
            return [
              ...curr,
              {
                part: currentStation.part,
                pickedId: null,
                correct: false,
                timedOut: true,
              },
            ]
          })
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(id)
  }, [phase, timerEnabled, isAnswered, currentStation])

  const handlePick = useCallback(
    (option) => {
      if (isAnswered || !currentStation) return
      const correct = option.id === currentStation.part.id
      setPickedId(option.id)
      setResults((curr) => [
        ...curr,
        {
          part: currentStation.part,
          pickedId: option.id,
          correct,
          timedOut: false,
        },
      ])
    },
    [isAnswered, currentStation]
  )

  const handleNext = () => {
    if (index + 1 < stations.length) {
      setIndex((prev) => prev + 1)
      setPickedId(null)
      setTimedOut(false)
      setShowHint(false)
      setTimeLeft(STATION_SECONDS)
      return
    }

    const finalCorrect = results.filter((r) => r.correct).length
    const finalPct = Math.round((finalCorrect / stations.length) * 100)
    const updatedBest = saveBestScore(regionId, finalPct)
    setBestPct(updatedBest)
    onBestScoreChange?.(updatedBest)
    setPhase('summary')
  }

  const handleRestart = () => {
    setStations(buildStations(allData, poolData))
    setIndex(0)
    setPickedId(null)
    setTimedOut(false)
    setShowHint(false)
    setTimeLeft(STATION_SECONDS)
    setResults([])
    setPhase('active')
  }

  const progressPct =
    phase === 'summary'
      ? 100
      : Math.round(((index + (isAnswered ? 1 : 0)) / stations.length) * 100)

  const finalPct =
    stations.length > 0 ? Math.round((correctCount / stations.length) * 100) : 0

  return (
    <motion.aside
      initial={{ opacity: 0, x: -24, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -24, scale: 0.98 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-label="OSPE Spotter Practice"
      className="fixed top-20 left-4 sm:left-6 z-40 w-[calc(100vw-2rem)] sm:w-105 max-h-[calc(100svh-6.5rem)] flex flex-col rounded-3xl bg-[#FFFDF8] md:bg-[#FFFDF8]/96 md:backdrop-blur-md border border-[#D8CFC0] shadow-[0_28px_70px_-20px_rgba(28,25,23,0.3)] overflow-hidden"
    >
      <div className="h-1 w-full bg-[#EFE9DD]">
        <div
        className="h-full bg-[#1E3A8A] transition-[width] duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-[#EAE3D7]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#1E3A8A]">
            OSPE Spotter · {syllabusLabel}
          </span>
          <h2 className="font-serif text-xl font-medium text-[#1C1917] leading-tight mt-0.5">
            {phase === 'summary'
              ? 'Session Summary'
              : `Station 0${index + 1} of 0${stations.length}`}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'active' && (
            <button
              type="button"
              onClick={() => setTimerEnabled((prev) => !prev)}
              title="Toggle 30s station timer"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest border transition-colors cursor-pointer ${
                !timerEnabled
                  ? 'bg-[#F6F2EA] border-[#DDD5C7] text-[#847A6D]'
                  : timeLeft <= 8 && !isAnswered
                    ? 'bg-rose-50 border-rose-400 text-rose-800'
                    : 'bg-[#F6F2EA] border-[#DDD5C7] text-[#1C1917]'
              }`}
            >
              <Timer className="w-3 h-3" />
              <span>{timerEnabled ? `${timeLeft}s` : 'Off'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close OSPE Spotter"
            className="p-1.5 rounded-full text-[#6B6257] hover:text-[#1C1917] hover:bg-[#F1ECE2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {phase === 'active' && currentStation ? (
          <>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5C544B]">
                Identify the isolated 3D layer on the right.
              </span>
              <span className="font-mono text-[11px] font-medium text-[#1E3A8A]">
                {correctCount}/{results.length} right
              </span>
            </div>

            <div>
              {showHint ? (
                <div className="p-3.5 rounded-2xl bg-[#F6F2EA] border border-[#E5DDD0] text-xs leading-relaxed text-[#352F29]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#1E3A8A] block mb-1">
                    Anatomical Clue
                  </span>
                  {currentStation.part.spotterHint}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F6F2EA] hover:bg-[#EFE9DD] border border-[#DDD5C7] text-[11px] font-medium text-[#4C453D] transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Show Clue</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {currentStation.options.map((option) => {
                const isPicked = pickedId === option.id
                const isCorrect = option.id === currentStation.part.id
                let style =
                  'bg-[#F6F2EA] border-[#E0D8CA] text-[#1C1917] hover:border-[#1C1917] hover:translate-x-0.5'

                if (isAnswered) {
                  if (isCorrect) {
                    style = 'bg-emerald-50 border-emerald-600/50 text-emerald-950'
                  } else if (isPicked) {
                    style = 'bg-rose-50 border-rose-600/50 text-rose-950'
                  } else {
                    style = 'bg-[#F6F2EA]/55 border-[#E8E1D5] text-[#8E8477]'
                  }
                }

                return (
                  <button
                    type="button"
                    key={option.id}
                    disabled={isAnswered}
                    onClick={() => handlePick(option)}
                   className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium transition-colors duration-150 cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${style}`}
                  >
                    <span>{option.name}</span>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    {isAnswered && isPicked && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>

            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-[#1E3A8A]/5 border border-[#1E3A8A]/20 text-xs leading-relaxed text-[#2C2722]"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#1E3A8A] block mb-1">
                  {timedOut
                    ? `Time Up — ${currentStation.part.name}`
                    : pickedId === currentStation.part.id
                      ? 'Correct Identification'
                      : `Answer: ${currentStation.part.name}`}
                </span>
                {currentStation.part.overview.keyFact}
              </motion.div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#E5DDD0] text-center">
              <div className="w-10 h-10 rounded-full bg-[#1E3A8A]/5 border border-[#1E3A8A]/20 flex items-center justify-center mx-auto mb-2.5">
                <Trophy className="w-4 h-4 text-[#1E3A8A]" />
              </div>
              <div className="font-serif text-4xl text-[#1C1917]">
                {correctCount} / {stations.length}
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B6257] mt-1">
                {finalPct}% accuracy
                {bestPct !== null ? ` · Best ${bestPct}%` : ''}
              </p>
            </div>

            <div className="space-y-2">
              {results.map((entry) => (
                <div
                  key={entry.part.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F6F2EA]/75 border border-[#E5DDD0]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {entry.correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#1C1917] truncate">
                        {entry.part.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#7A7063]">
                        {entry.timedOut
                          ? 'Timed out'
                          : entry.correct
                            ? 'Identified'
                            : 'Needs review'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReviewPart(entry.part)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#D8CFC0] text-[11px] font-medium text-[#1C1917] hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Review</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="px-5 py-3.5 bg-[#F6F2EA]/75 border-t border-[#EAE3D7] flex items-center justify-between gap-3">
        {phase === 'active' ? (
          <>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7063]">
              Best: {bestPct !== null ? `${bestPct}%` : '—'}
            </span>
            <button
              type="button"
              disabled={!isAnswered}
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-xs font-medium transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>
                {index + 1 < stations.length ? 'Next Station' : 'See Results'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#CFC6B6] text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-xs font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Shuffled</span>
            </button>
          </>
        )}
      </div>
    </motion.aside>
  )
}