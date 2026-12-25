import React, { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowUpRight, Focus, EyeOff } from 'lucide-react'

function findMatchDetails(part, rawQuery) {
  const q = rawQuery.trim().toLowerCase()
  if (!q) {
    return {
      matchReason: `${part.system} System`,
      snippet: part.overview.summary,
    }
  }

  if (part.name.toLowerCase().includes(q)) {
    return {
      matchReason: 'Structure',
      snippet: part.overview.summary,
    }
  }

  if (part.system.toLowerCase().includes(q)) {
    return {
      matchReason: 'System',
      snippet: part.overview.summary,
    }
  }

  if (part.syllabusTag.toLowerCase().includes(q)) {
    return {
      matchReason: 'Syllabus',
      snippet: part.syllabusTag,
    }
  }

  const matchedLayer = part.layers.find((layer) => layer.toLowerCase().includes(q))
  if (matchedLayer) {
    return {
      matchReason: 'Sub-layer',
      snippet: matchedLayer,
    }
  }

  const matchedClinical = part.clinical.find((pearl) =>
    pearl.toLowerCase().includes(q)
  )
  if (matchedClinical) {
    return {
      matchReason: 'Clinical Pearl',
      snippet: matchedClinical,
    }
  }

  if (
    part.overview.summary.toLowerCase().includes(q) ||
    part.overview.keyFact.toLowerCase().includes(q) ||
    part.overview.depth.toLowerCase().includes(q)
  ) {
    return {
      matchReason: 'Overview',
      snippet: part.overview.keyFact.toLowerCase().includes(q)
        ? part.overview.keyFact
        : part.overview.summary,
    }
  }

  return null
}

export default function SearchModal({
  isOpen,
  onClose,
  data,
  spotterMode,
  onDisableSpotter,
  onSelectResult,
}) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef(null)

  const results = useMemo(() => {
    return data
      .map((part) => {
        const match = findMatchDetails(part, query)
        return match ? { part, ...match } : null
      })
      .filter(Boolean)
  }, [data, query])

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIdx(0)
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 40)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (spotterMode || results.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((prev) => (prev + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((prev) => (prev - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const picked = results[activeIdx]
      if (picked) {
        onSelectResult(picked.part, false)
      }
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#1C1917]/30 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={handleKeyDown}
            role="dialog"
            aria-modal="true"
            aria-label="Search anatomy atlas"
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-xl rounded-3xl bg-[#FFFDF8] border border-[#DDD5C7] shadow-[0_28px_80px_-20px_rgba(28,25,23,0.32)] overflow-hidden"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E7E0D4]">
              <Search className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={spotterMode}
                placeholder="Search structures, sub-layers, or clinical terms..."
                className="flex-1 bg-transparent text-sm text-[#1C1917] placeholder:text-[#8E8477] outline-none disabled:opacity-50"
              />
              {query && !spotterMode && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7063] hover:text-[#1C1917] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 rounded-full text-[#7A7063] hover:text-[#1C1917] hover:bg-[#F1ECE2] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-96 overflow-y-auto p-3">
              {spotterMode ? (
                <div className="flex flex-col items-center text-center py-10 px-6">
                  <div className="w-10 h-10 rounded-full bg-[#F6F2EA] border border-[#E5DDD0] flex items-center justify-center mb-3">
                    <EyeOff className="w-4 h-4 text-[#1C1917]" />
                  </div>
                  <p className="font-serif text-xl text-[#1C1917]">
                    Search paused in Spotter Mode
                  </p>
                  <p className="text-xs text-[#6B6257] mt-1 max-w-xs leading-relaxed">
                    Structure names and sub-layer keywords stay hidden while you
                    test yourself.
                  </p>
                  <button
                    type="button"
                    onClick={onDisableSpotter}
                    className="mt-4 px-4 py-2 rounded-full bg-[#1C1917] text-[#FFFDF8] hover:bg-[#1E3A8A] text-xs font-medium transition-colors cursor-pointer"
                  >
                    Exit Spotter to Search
                  </button>
                </div>
              ) : results.length === 0 ? (
                <div className="py-10 px-6 text-center">
                  <p className="font-serif text-lg text-[#1C1917]">
                    No matching anatomical layers
                  </p>
                  <p className="text-xs text-[#7A7063] mt-1">
                    Try terms like “melanocytes”, “insulin”, “artery”, or “osteon”.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((item, idx) => {
                    const isFocused = idx === activeIdx
                    return (
                      <div
                        key={item.part.id}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => onSelectResult(item.part, false)}
                        className={`group flex items-start gap-3.5 px-3.5 py-3 rounded-2xl transition-colors cursor-pointer ${
                          isFocused
                            ? 'bg-[#F6F2EA] border border-[#DDD5C7]'
                            : 'bg-transparent border border-transparent hover:bg-[#F6F2EA]/70'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 mt-1.5 border border-[#1C1917]/15"
                          style={{ backgroundColor: item.part.color }}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-serif text-lg leading-tight text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                              {item.part.name}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 rounded-full bg-[#1E3A8A]/5 text-[#1E3A8A]">
                              {item.matchReason}
                            </span>
                          </div>
                          <p className="text-xs text-[#5C544B] mt-1 line-clamp-1">
                            {item.snippet}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                          <button
                            type="button"
                            title={`Isolate ${item.part.name}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectResult(item.part, true)
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#D8CFC0] text-[#1C1917] hover:bg-[#1E3A8A] hover:border-[#1E3A8A] hover:text-[#FFFDF8] text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            <Focus className="w-3 h-3" />
                            <span className="hidden sm:inline">Isolate</span>
                          </button>
                          <ArrowUpRight className="w-4 h-4 text-[#8D8274] group-hover:text-[#1C1917] transition-colors" />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between px-5 py-2.5 bg-[#F6F2EA]/70 border-t border-[#E7E0D4] font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7063]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Peel & Open</span>
              </div>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}