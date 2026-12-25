import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'layers', label: 'Layers' },
  { id: 'clinical', label: 'Clinical' },
  { id: 'viva', label: 'Viva' },
  { id: 'recall', label: 'Recall' },
]

export default function StudyDrawer({ part, spotterMode, onClose }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedOption, setSelectedOption] = useState(null)
  const [revealedViva, setRevealedViva] = useState({})

  useEffect(() => {
    setActiveTab('overview')
    setSelectedOption(null)
    setRevealedViva({})
  }, [part?.id])

  const vivaList = part?.viva || []
  const revealedCount = Object.values(revealedViva).filter(Boolean).length

  const toggleVivaAnswer = (idx) => {
    setRevealedViva((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }))
  }

  return (
    <AnimatePresence>
      {part && (
        <>
          {/* Soft paper scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#1C1917]/35 md:bg-[#1C1917]/20 md:backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-3 right-3 bottom-3 z-50 w-100 max-w-[calc(100vw-1.5rem)] flex flex-col rounded-3xl bg-[#FFFDF8] border border-[#DDD5C7] shadow-[0_28px_80px_-20px_rgba(28,25,23,0.3)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 pb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#1E3A8A] mb-2">
                  Plate 0{part.peelOrder} · {part.syllabusTag}
                </div>
                <h2 className="font-serif text-2xl font-medium text-[#1C1917] leading-tight">
                  {spotterMode ? 'Identify This Structure' : part.name}
                </h2>
                <p className="text-xs text-[#6B6257] mt-1">
                  {spotterMode ? part.spotterHint : `${part.system} System`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full text-[#6B6257] hover:text-[#1C1917] hover:bg-[#F1ECE2] transition-colors cursor-pointer"
                aria-label="Close panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 5-Tab Sliding Underline Bar */}
            <div className="flex items-center justify-between px-6 border-b border-[#E7E0D4]">
              {TABS.map(({ id, label }) => {
                const isActive = activeTab === id
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`relative py-3 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#1C1917]'
                        : 'text-[#847A6D] hover:text-[#1C1917]'
                    }`}
                  >
                    {label}
                    {isActive && (
                      <motion.span
                        layoutId="drawerActiveTab"
                        className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#1E3A8A]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {activeTab === 'overview' && (
                    <>
                      <p className="text-[14.5px] leading-relaxed text-[#352F29]">
                        {part.overview.summary}
                      </p>

                      <div className="grid grid-cols-1 gap-3 pt-2">
                        <div className="p-4 rounded-2xl bg-[#F6F2EA] border border-[#E5DDD0]">
                          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063] mb-1">
                            Anatomical Depth
                          </div>
                          <div className="text-sm font-semibold text-[#1C1917]">
                            {part.overview.depth}
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#1E3A8A]/5 border border-[#1E3A8A]/20">
                          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1E3A8A] mb-1">
                            Key Distinction
                          </div>
                          <div className="text-xs leading-relaxed text-[#1C1917]">
                            {part.overview.keyFact}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab('layers')}
                        className="group inline-flex items-center gap-2 pt-2 text-xs font-semibold text-[#1E3A8A] cursor-pointer"
                      >
                        <span className="editorial-link">Explore microscopic sub-layers</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </button>
                    </>
                  )}

                  {activeTab === 'layers' && (
                    <div className="space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#7A7063] mb-3">
                        Superficial → Deep Organization
                      </p>
                      {part.layers.map((layer, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F6F2EA] border border-[#E6DFD3] hover:border-[#C8BFAF] transition-colors"
                        >
                          <span className="font-mono text-[11px] font-medium text-[#1E3A8A] mt-0.5 shrink-0">
                            0{idx + 1}
                          </span>
                          <span className="text-xs leading-relaxed text-[#2C2722]">
                            {layer}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'clinical' && (
                    <div className="space-y-3">
                      {part.clinical.map((pearl, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.06 }}
                          className="p-4 rounded-2xl bg-[#F6F2EA] border-l-2 border-l-[#A63A2B] border border-[#E6DFD3] text-xs leading-relaxed text-[#2C2722]"
                        >
                          {pearl}
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'viva' && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#7A7063]">
                          Oral Exam Flashcards
                        </span>
                        <span className="font-mono text-[10px] text-[#1E3A8A]">
                          {revealedCount} / {vivaList.length} revealed
                        </span>
                      </div>

                      {vivaList.map((item, idx) => {
                        const isOpen = Boolean(revealedViva[idx])
                        return (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-[#F6F2EA] border border-[#E5DDD0] space-y-3"
                          >
                            <p className="font-serif text-[16px] leading-snug text-[#1C1917]">
                              {item.q}
                            </p>

                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.p
                                  initial={{ opacity: 0, y: 4 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -4 }}
                                  transition={{ duration: 0.18 }}
                                  className="text-xs leading-relaxed text-[#2C2722] pt-2 border-t border-[#DFD7C9]"
                                >
                                  {item.a}
                                </motion.p>
                              )}
                            </AnimatePresence>

                            <button
                              type="button"
                              onClick={() => toggleVivaAnswer(idx)}
                              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E3A8A] hover:text-[#1C1917] transition-colors cursor-pointer"
                            >
                              {isOpen ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>Hide Answer</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Reveal Answer</span>
                                </>
                              )}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {activeTab === 'recall' && (
                    <div className="space-y-3.5">
                      <p className="font-serif text-[17px] leading-snug text-[#1C1917]">
                        {part.recall.question}
                      </p>
                      <div className="space-y-2">
                        {part.recall.options.map((opt, idx) => {
                          const isPicked = selectedOption === idx
                          const isCorrect = idx === part.recall.answerIndex
                          let style =
                            'bg-[#F6F2EA] border-[#E0D8CA] text-[#2C2722] hover:border-[#1C1917] hover:translate-x-0.5'

                          if (selectedOption !== null) {
                            if (isCorrect) {
                              style =
                                'bg-emerald-50 border-emerald-600/50 text-emerald-950'
                            } else if (isPicked) {
                              style = 'bg-rose-50 border-rose-600/50 text-rose-950'
                            } else {
                              style =
                                'bg-[#F6F2EA]/60 border-[#E8E1D5] text-[#8E8477]'
                            }
                          }

                          return (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => setSelectedOption(idx)}
                              className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium transition-colors duration-150 cursor-pointer flex items-center justify-between ${style}`}
                            >
                              <span>{opt}</span>
                              {selectedOption !== null && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                              )}
                            </button>
                          )
                        })}
                      </div>

                      {selectedOption !== null && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 rounded-2xl bg-[#1E3A8A]/5 border border-[#1E3A8A]/20 text-xs leading-relaxed text-[#2C2722]"
                        >
                          <span className="font-mono uppercase text-[10px] tracking-[0.14em] text-[#1E3A8A] block mb-1">
                            Explanation
                          </span>
                          {part.recall.explanation}
                        </motion.div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}