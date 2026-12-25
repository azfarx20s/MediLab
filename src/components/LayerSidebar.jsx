import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, GraduationCap, Layers } from 'lucide-react'

export default function LayerSidebar({
  data,
  selectedPart,
  selectedSyllabus,
  setSelectedSyllabus,
  spotterMode,
  onJumpToPart,
}) {
  const [open, setOpen] = useState(true)

  const syllabusModules = useMemo(() => {
    const unique = Array.from(new Set(data.map((item) => item.syllabusTag)))
    return ['All Modules', ...unique]
  }, [data])

  const visibleLayers = useMemo(() => {
    if (selectedSyllabus === 'All Modules') return data
    return data.filter((item) => item.syllabusTag === selectedSyllabus)
  }, [data, selectedSyllabus])

  return (
    <div className="fixed top-20 left-5 z-30 flex flex-col items-start">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-sky-500/40 text-xs font-semibold text-white shadow-xl transition cursor-pointer"
      >
        <Layers className="w-3.5 h-3.5 text-sky-400" />
        <span>Layers & Syllabus</span>
        {open ? (
          <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mt-2 w-67max-h-[62vh] overflow-y-auto rounded-2xl bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 shadow-2xl p-3.5 space-y-4"
          >
            {/* Syllabus Module Filter */}
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
                <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
                <span>Syllabus Block</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {syllabusModules.map((moduleName) => {
                  const active = selectedSyllabus === moduleName
                  return (
                    <button
                      type="button"
                      key={moduleName}
                      onClick={() => setSelectedSyllabus(moduleName)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer text-left ${
                        active
                          ? 'bg-sky-500 text-zinc-950'
                          : 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {moduleName}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="h-px bg-zinc-800/80" />

            {/* Superficial-to-Deep Layer Legend */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
                <span>Layers ({visibleLayers.length})</span>
                <span>Superficial → Deep</span>
              </div>

              <div className="space-y-1.5">
                {visibleLayers.map((part) => {
                  const isSelected = selectedPart?.id === part.id
                  return (
                    <button
                      type="button"
                      key={part.id}
                      onClick={() => onJumpToPart(part)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-sky-500/15 border-sky-400/60 text-white'
                          : 'bg-zinc-900/80 border-zinc-800/80 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-sm shrink-0 border border-white/15"
                        style={{ backgroundColor: part.color }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium truncate">
                          {spotterMode
                            ? `Layer #${part.peelOrder} · ???`
                            : part.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
                          {part.system}
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        L{part.peelOrder}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}