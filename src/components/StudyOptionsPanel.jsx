import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  ArrowLeft,
  ChevronRight,
  Bone,
  Activity,
  Network,
  Stethoscope,
  Users,
  HelpCircle,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react'
import { STUDY_TOPICS } from '../data/bodyAnatomyData'

const TOPIC_ICONS = {
  osteology: Bone,
  muscles: Activity,
  neurovascular: Network,
  clinical: Stethoscope,
  sexSpecific: Users,
  viva: HelpCircle,
}

export default function StudyOptionsPanel({
  part,
  showSkeleton,
  sex,
  spotterMode,
  onClose,
}) {
  const [selectedTopicId, setSelectedTopicId] = useState(null)
  const [revealedViva, setRevealedViva] = useState({})
  const [pickedOption, setPickedOption] = useState(null)
  const [compareOppositeSex, setCompareOppositeSex] = useState(false)

  useEffect(() => {
    setSelectedTopicId(null)
    setRevealedViva({})
    setPickedOption(null)
    setCompareOppositeSex(false)
  }, [part?.id])

  const displayName = spotterMode
    ? 'Unlabeled Structure'
    : !showSkeleton && part?.bodyName
      ? part.bodyName
      : part?.name

  const activeSexKey = compareOppositeSex
    ? sex === 'female'
      ? 'male'
      : 'female'
    : sex

  const activeTopicMeta = STUDY_TOPICS.find((t) => t.id === selectedTopicId)
  const topicContent = part && selectedTopicId ? part.topics[selectedTopicId] : null

  return (
    <AnimatePresence>
      {part && (
        <motion.aside
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          aria-label="Study options"
          className="fixed z-30 left-3 right-3 bottom-[max(5.1rem,calc(env(safe-area-inset-bottom)+4.8rem))] max-h-[56dvh] lg:left-auto lg:top-20 lg:right-5 lg:bottom-24 lg:w-96 xl:w-105 lg:max-h-none flex flex-col rounded-3xl bg-[#fffefb]/92 backdrop-blur-xl border border-[#dfdbd0] shadow-[0_24px_70px_-24px_rgba(31,36,33,0.22)] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3.5 border-b border-[#e9e5db] shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#2d635b]">
                  {part.regionTag}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#2d635b]/8 text-[#2d635b]">
                  {sex === 'female' ? 'Female' : 'Male'}
                </span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#1f2421] leading-tight">
                {displayName}
              </h2>
              {!spotterMode && (
                <p className="font-serif italic text-xs text-[#6a726c] mt-0.5">
                  {part.latinName}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#5c645e] hover:text-[#1f2421] hover:bg-[#eeebe3] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body: Options Picker OR Selected Study Topic */}
          <div className="flex-1 overflow-y-auto calm-scroll p-5">
            <AnimatePresence mode="wait">
              {!selectedTopicId ? (
                <motion.div
                  key="options-picker"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-2.5"
                >
                  <p className="text-xs text-[#5c645e] mb-3">
                    {spotterMode
                      ? part.spotterHint
                      : 'Choose what you would like to study about this region:'}
                  </p>

                  {STUDY_TOPICS.map((topic) => {
                    const Icon = TOPIC_ICONS[topic.id] || Bone
                    const subtitle =
                      topic.id === 'sexSpecific'
                        ? `${sex === 'female' ? 'Female' : 'Male'} anatomy & opposite-sex comparison`
                        : topic.description

                    return (
                      <button
                        type="button"
                        key={topic.id}
                        onClick={() => setSelectedTopicId(topic.id)}
                        className="group w-full min-h-14 flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[#f7f4ee] hover:bg-[#2d635b]/8 border border-[#e5e0d5] hover:border-[#2d635b]/35 text-left transition-all duration-200 cursor-pointer"
                      >
                        <span className="w-9 h-9 rounded-xl bg-[#fffefb] border border-[#e5e0d5] group-hover:border-[#2d635b]/30 flex items-center justify-center text-[#2d635b] shrink-0 transition-colors">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-[#1f2421] leading-snug">
                            {topic.label}
                          </span>
                          <span className="block text-[11px] text-[#666e68] mt-0.5 leading-snug">
                            {subtitle}
                          </span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#8c948e] group-hover:text-[#2d635b] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    )
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key={`topic-${selectedTopicId}`}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Back + Quick Topic Jump */}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTopicId(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2d635b] hover:text-[#1f2421] transition-colors cursor-pointer py-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All study options</span>
                    </button>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a827c]">
                      {activeTopicMeta?.shortLabel}
                    </span>
                  </div>

                  {/* Quick Topic Pill Strip */}
                  <div className="flex flex-wrap gap-1.5">
                    {STUDY_TOPICS.map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => {
                          setSelectedTopicId(t.id)
                          setPickedOption(null)
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          selectedTopicId === t.id
                            ? 'bg-[#2d635b] text-[#fffefb]'
                            : 'bg-[#f3f0e8] text-[#5c645e] hover:text-[#1f2421]'
                        }`}
                      >
                        {t.shortLabel}
                      </button>
                    ))}
                  </div>

                  {/* Topic Body */}
                  {selectedTopicId === 'sexSpecific' && topicContent && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-xl font-medium text-[#1f2421]">
                          {topicContent[activeSexKey].badge}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setCompareOppositeSex((p) => !p)}
                          className="shrink-0 px-2.5 py-1 rounded-full border border-[#d6d1c6] bg-[#fffefb] text-[11px] font-medium text-[#2d635b] hover:border-[#2d635b] transition-colors cursor-pointer"
                        >
                          Compare {activeSexKey === 'female' ? 'Male' : 'Female'}
                        </button>
                      </div>

                      <p className="text-xs leading-relaxed text-[#4f5751]">
                        {topicContent[activeSexKey].summary}
                      </p>

                      <div className="space-y-2.5">
                        {topicContent[activeSexKey].points.map((pt, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded-2xl bg-[#f7f4ee] border border-[#e6e1d7] text-xs leading-relaxed text-[#2a302c]"
                          >
                            {pt}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedTopicId === 'viva' && (
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6d756f]">
                          Oral Exam Flashcards
                        </p>
                        {part.topics.viva.map((item, idx) => {
                          const open = Boolean(revealedViva[idx])
                          return (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-[#f7f4ee] border border-[#e6e1d7] space-y-2.5"
                            >
                              <p className="font-serif text-lg leading-snug text-[#1f2421]">
                                {item.q}
                              </p>
                              {open && (
                                <p className="text-xs leading-relaxed text-[#2a302c] pt-2 border-t border-[#e1dcd1]">
                                  {item.a}
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedViva((prev) => ({
                                    ...prev,
                                    [idx]: !prev[idx],
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2d635b] hover:text-[#1f2421] transition-colors cursor-pointer"
                              >
                                {open ? (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" />
                                    <span>Hide answer</span>
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Reveal answer</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )
                        })}
                      </div>

                      <div className="pt-2 border-t border-[#e7e2d8] space-y-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6d756f]">
                          Single Best Answer
                        </p>
                        <p className="font-serif text-lg leading-snug text-[#1f2421]">
                          {part.topics.recall.question}
                        </p>
                        <div className="space-y-2">
                          {part.topics.recall.options.map((opt, idx) => {
                            const isPicked = pickedOption === idx
                            const isCorrect = idx === part.topics.recall.answerIndex
                            let style =
                              'bg-[#f7f4ee] border-[#e2ddd2] text-[#2a302c] hover:border-[#2d635b]/60'
                            if (pickedOption !== null) {
                              if (isCorrect) {
                                style = 'bg-emerald-50 border-emerald-600/45 text-emerald-950'
                              } else if (isPicked) {
                                style = 'bg-rose-50 border-rose-500/45 text-rose-950'
                              } else {
                                style = 'bg-[#f7f4ee]/60 border-[#e9e4da] text-[#8a928c]'
                              }
                            }
                            return (
                              <button
                                type="button"
                                key={idx}
                                onClick={() => setPickedOption(idx)}
                                className={`w-full min-h-11 text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                              >
                                <span>{opt}</span>
                                {pickedOption !== null && isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                )}
                              </button>
                            )
                          })}
                        </div>
                        {pickedOption !== null && (
                          <div className="p-3.5 rounded-2xl bg-[#2d635b]/8 border border-[#2d635b]/20 text-xs leading-relaxed text-[#2a302c]">
                            {part.topics.recall.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedTopicId !== 'sexSpecific' &&
                    selectedTopicId !== 'viva' &&
                    topicContent && (
                      <div className="space-y-3.5">
                        <h3 className="font-serif text-xl font-medium text-[#1f2421]">
                          {topicContent.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#4f5751]">
                          {topicContent.summary}
                        </p>
                        <div className="space-y-2.5">
                          {topicContent.points.map((pt, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#f7f4ee] border border-[#e6e1d7] text-xs leading-relaxed text-[#2a302c]"
                            >
                              <span className="font-mono text-[10px] text-[#2d635b] mt-0.5 shrink-0">
                                0{i + 1}
                              </span>
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}