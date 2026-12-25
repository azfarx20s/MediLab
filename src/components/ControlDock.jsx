import React from 'react'
import { motion } from 'framer-motion'
import { Layers, RotateCcw, Microscope, Activity, User } from 'lucide-react'

export default function ControlDock({
  presets = [],
  peelAmount,
  setPeelAmount,
  sex = 'male',
  onChangeSex,
  microView = 'body',
  onChangeMicroView,
  onSelectPreset,
  onReset,
}) {
  const isBody = microView === 'body'

  const activePresetId = presets.reduce(
    (closest, preset) => {
      const diff = Math.abs(peelAmount - preset.peel)
      if (diff <= 0.08 && diff < closest.diff) {
        return { id: preset.id, diff }
      }
      return closest
    },
    { id: null, diff: Infinity }
  ).id

  return (
    <div className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 max-w-[calc(100vw-1rem)]">
      {/* Row 1: Layer-by-Layer Peel Presets */}
      {isBody && presets.length > 0 && (
       <div className="flex items-center gap-0.5 p-1 rounded-full bg-[#FFFDF8] md:bg-[#FFFDF8]/95 md:backdrop-blur-md border border-[#D8CFC0] shadow-[0_6px_18px_-10px_rgba(28,25,23,0.22)] md:shadow-[0_10px_28px_-14px_rgba(28,25,23,0.28)] overflow-x-auto max-w-[calc(100vw-1rem)]">
          {presets.map((preset) => {
            const isActive = activePresetId === preset.id
            return (
              <button
                type="button"
                key={preset.id}
                onClick={() => onSelectPreset(preset)}
                className={`relative px-2.5 sm:px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  isActive ? 'text-[#FFFDF8]' : 'text-[#4C453D] hover:text-[#1C1917]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activePeelPreset"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1E3A8A]"
                  />
                )}
                <span className="relative z-10">{preset.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Row 2: Peel Slider + Sex Toggle + 3D Micro Views + Reset */}
     <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-full bg-[#FFFDF8] md:bg-[#FFFDF8]/95 md:backdrop-blur-md border border-[#D8CFC0] shadow-[0_6px_18px_-10px_rgba(28,25,23,0.24)] md:shadow-[0_14px_40px_-14px_rgba(28,25,23,0.3)] overflow-x-auto max-w-[calc(100vw-1rem)]">
        {isBody ? (
          <div className="flex items-center gap-2 w-28 sm:w-40 shrink-0">
            <Layers className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
            <div className="flex flex-col w-full gap-0.5">
              <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-wider text-[#6B6257]">
                <span>Peel</span>
                <span className="text-[#1C1917] font-semibold">
                  {Math.round(peelAmount * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.98"
                step="0.01"
                value={peelAmount}
                onChange={(e) => setPeelAmount(parseFloat(e.target.value))}
                className="atlas-slider w-full"
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onChangeMicroView('body')}
            className="px-3 py-1.5 rounded-full bg-[#1C1917] text-[#FFFDF8] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            <span>Back to Body</span>
          </button>
        )}

        <div className="h-5 w-px bg-[#DFD7C9] shrink-0" />

        {/* Male / Female Toggle */}
        <div className="flex items-center gap-0.5 bg-[#F1ECE2] p-0.5 rounded-full shrink-0">
          <button
            type="button"
            onClick={() => onChangeSex('male')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
              sex === 'male' ? 'bg-[#1C1917] text-[#FFFDF8]' : 'text-[#574F45] hover:text-[#1C1917]'
            }`}
          >
            Male
          </button>
          <button
            type="button"
            onClick={() => onChangeSex('female')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
              sex === 'female' ? 'bg-[#1C1917] text-[#FFFDF8]' : 'text-[#574F45] hover:text-[#1C1917]'
            }`}
          >
            Female
          </button>
        </div>

        <div className="h-5 w-px bg-[#DFD7C9] shrink-0 hidden sm:block" />

        {/* Micro Cutaway Shortcuts */}
        <button
          type="button"
          onClick={() => onChangeMicroView(microView === 'skin' ? 'body' : 'skin')}
          title="3D Skin Layers Cross-Section"
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
            microView === 'skin'
              ? 'bg-[#1E3A8A] text-[#FFFDF8]'
              : 'text-[#1C1917] hover:bg-[#EFE9DD]'
          }`}
        >
          <Microscope className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Skin Layers</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeMicroView(microView === 'blood' ? 'body' : 'blood')}
          title="3D Blood Cells Inside Vessel"
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
            microView === 'blood'
              ? 'bg-[#991B1B] text-[#FFFDF8]'
              : 'text-[#1C1917] hover:bg-[#EFE9DD]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Blood Cells</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Reset View"
          aria-label="Reset View"
          className="p-2 rounded-full text-[#5C544B] hover:text-[#1C1917] hover:bg-[#EFE9DD] transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}