import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Layers,
  Activity,
  Droplets,
  Zap,
  Stethoscope,
  Users,
  ChevronDown,
  Microscope,
  HeartPulse,
  HelpCircle,
} from 'lucide-react'

export default function StudyOptionsPanel({
  part,
  sex = 'male',
  spotterMode = false,
  onOpenMicroView,
  onOpenHeartCutaway,
  onClose,
}) {
  const [openKey, setOpenKey] = useState('layers')

  useEffect(() => {
    setOpenKey('layers')
  }, [part?.id])

  const sections = part
    ? [
        {
          key: 'layers',
          title: 'Layers & Structure',
          subtitle: 'Anatomical subdivisions & key landmarks',
          icon: Layers,
          content: (
            <ul className="space-y-2 text-[13px] text-[#3E3831] leading-relaxed">
              {part.layers.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: part.color }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ),
        },
        {
          key: 'blood',
          title: 'Blood Supply & Cells',
          subtitle: 'Arteries, veins & cellular physiology',
          icon: Droplets,
          content: (
            <p className="text-[13px] text-[#3E3831] leading-relaxed">
              {part.topics?.blood || part.overview?.keyFact}
            </p>
          ),
        },
        {
          key: 'nerves',
          title: 'Nerve Supply',
          subtitle: 'Motor, sensory & autonomic roots',
          icon: Zap,
          content: (
            <p className="text-[13px] text-[#3E3831] leading-relaxed">
              {part.topics?.nerves}
            </p>
          ),
        },
        {
          key: 'clinical',
          title: 'Clinical Anatomy',
          subtitle: 'Exam signs, trauma & procedures',
          icon: Stethoscope,
          content: (
            <ul className="space-y-2 text-[13px] text-[#3E3831] leading-relaxed">
              {part.clinical.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-[10px] text-[#1E3A8A] mt-1 shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ),
        },
        {
          key: 'sexDiff',
          title: 'Male & Female Comparison',
          subtitle: `Viewing ${sex === 'female' ? 'Female' : 'Male'} + opposite-sex note`,
          icon: Users,
          content: (
            <div className="space-y-2.5 text-[13px] text-[#3E3831] leading-relaxed">
              <div className="p-2.5 rounded-xl bg-[#F4EFE5] border border-[#E2DACB]">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#1E3A8A] block mb-1">
                  Male
                </span>
                <p>{part.topics?.sexDiff?.male}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F4EFE5] border border-[#E2DACB]">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#9D174D] block mb-1">
                  Female
                </span>
                <p>{part.topics?.sexDiff?.female}</p>
              </div>
            </div>
          ),
        },
        {
          key: 'viva',
          title: 'High-Yield Viva Q&A',
          subtitle: `${part.viva.length} exam recall questions`,
          icon: HelpCircle,
          content: (
            <div className="space-y-3 text-[13px] leading-relaxed">
              {part.viva.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[#F4EFE5] border border-[#E2DACB]">
                  <p className="font-medium text-[#1C1917] mb-1">{item.q}</p>
                  <p className="text-[#4C453D]">{item.a}</p>
                </div>
              ))}
            </div>
          ),
        },
      ]
    : []

  return (
    <AnimatePresence>
      {part && (
        <motion.aside
          key={part.id}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed z-40 bottom-0 inset-x-0 max-h-[60vh] rounded-t-3xl lg:rounded-3xl lg:inset-x-auto lg:left-6 lg:top-20 lg:bottom-28 lg:max-h-none lg:w-[min(39vw,480px)] bg-[#FFFDF8] border border-[#D8CFC0] shadow-[0_24px_60px_-20px_rgba(28,25,23,0.32)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 pt-5 pb-4 border-b border-[#E7E0D3] shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: part.color }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7063]">
                    {part.system} · {sex === 'female' ? 'Female' : 'Male'}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-[26px] font-medium text-[#1C1917] leading-tight">
                  {spotterMode ? `Region 0${part.peelOrder} — Identify` : part.name}
                </h2>
                {!spotterMode && (
                  <p className="font-serif italic text-xs text-[#6B6257] mt-0.5">
                    {part.latinName}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close study panel"
                className="p-2 rounded-full bg-[#F3EEE4] hover:bg-[#1C1917] text-[#4C453D] hover:text-[#FFFDF8] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action jump buttons for deep 3D inspections */}
            <div className="mt-3 flex flex-wrap gap-2">
              {part.microView === 'skin' && (
                <button
                  type="button"
                  onClick={() => onOpenMicroView('skin')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1E3A8A] text-[#FFFDF8] text-xs font-medium cursor-pointer hover:bg-[#1C1917] transition-colors"
                >
                  <Microscope className="w-3.5 h-3.5" />
                  <span>Open 3D Skin Cross-Section</span>
                </button>
              )}
              {part.microView === 'blood' && (
                <button
                  type="button"
                  onClick={() => onOpenMicroView('blood')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#991B1B] text-[#FFFDF8] text-xs font-medium cursor-pointer hover:bg-[#1C1917] transition-colors"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Open 3D Blood Cells Vessel</span>
                </button>
              )}
              {part.hasHeartCutaway && (
                <button
                  type="button"
                  onClick={onOpenHeartCutaway}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#9F1239] text-[#FFFDF8] text-xs font-medium cursor-pointer hover:bg-[#1C1917] transition-colors"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>Open Heart Cutaway</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Accordion Options */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
            {spotterMode ? (
              <div className="p-4 rounded-2xl bg-[#F4EFE5] border border-[#DFD7C8] text-sm text-[#3E3831]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#1E3A8A] mb-1.5">
                  Blind Spotter Hint
                </p>
                <p>{part.spotterHint}</p>
              </div>
            ) : (
              sections.map((sec) => {
                const Icon = sec.icon
                const isOpen = openKey === sec.key
                return (
                  <div
                    key={sec.key}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'bg-[#FBF8F1] border-[#CFC6B6]'
                        : 'bg-[#F4EFE5]/70 border-[#E5DDD0] hover:border-[#CFC6B6]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenKey(isOpen ? '' : sec.key)}
                      className="w-full px-4 py-3 flex items-center gap-3 text-left cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#FFFDF8] border border-[#E2DACB] flex items-center justify-center shrink-0 text-[#1E3A8A]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1C1917] leading-tight">
                          {sec.title}
                        </p>
                        <p className="text-[11px] text-[#6B6257] truncate mt-0.5">
                          {sec.subtitle}
                        </p>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#7A7063] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-[#E8E1D5]">
                        {sec.content}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}