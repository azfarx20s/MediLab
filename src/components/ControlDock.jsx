import React from 'react'
import { motion } from 'framer-motion'
import { Layers, Focus, Eye, EyeOff, RotateCcw } from 'lucide-react'

export default function ControlDock({
  presets = [],
  peelAmount,
  setPeelAmount,
  isolated,
  onToggleIsolate,
  spotterMode,
  setSpotterMode,
  selectedPart,
  onSelectPreset,
  onReset,
}) {
  const activePresetId = presets.reduce(
    (closest, preset) => {
      const diff = Math.abs(peelAmount - preset.peel)
      if (diff <= 0.05 && diff < closest.diff) {
        return { id: preset.id, diff }
      }
      return closest
    },
    { id: null, diff: Infinity }
  ).id

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[calc(100vw-1.5rem)]">
      {/* Quick Layer-by-Layer Peel Presets */}
      <div className="flex items-center gap-0.5 p-1 rounded-full bg-[#FFFDF8]/92 backdrop-blur-md border border-[#D8CFC0] shadow-[0_10px_28px_-14px_rgba(28,25,23,0.2)]">
        {presets.map((preset) => {
          const isActive = activePresetId === preset.id
          return (
            <button
              type="button"
              key={preset.id}
              onClick={() => onSelectPreset(preset)}
              className={`relative px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-200 cursor-pointer ${
                isActive ? 'text-[#FFFDF8]' : 'text-[#5C544B] hover:text-[#1C1917]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activePeelPreset"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#1E3A8A]"
                />
              )}
              <span className="relative z-10">
                {spotterMode ? preset.spotterLabel : preset.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Main Peel Slider & Tool Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 px-4 py-2.5 rounded-full bg-[#FFFDF8]/92 backdrop-blur-md border border-[#D8CFC0] shadow-[0_14px_40px_-14px_rgba(28,25,23,0.22)]">
        <div className="flex items-center gap-2.5 w-32 sm:w-44">
          <Layers className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
          <div className="flex flex-col w-full gap-1">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6257]">
              <span>Peel</span>
              <span className="text-[#1C1917] font-medium">
                {Math.round(peelAmount * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="0.92"
              step="0.01"
              value={peelAmount}
              onChange={(e) => setPeelAmount(parseFloat(e.target.value))}
              className="atlas-slider w-full"
            />
          </div>
        </div>

        <div className="h-5 w-px bg-[#DFD7C9]" />

        <button
          type="button"
          onClick={onToggleIsolate}
          disabled={!selectedPart}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
            isolated
              ? 'bg-[#1E3A8A] text-[#FFFDF8] shadow-sm'
              : 'text-[#1C1917] hover:bg-[#EFE9DD]'
          }`}
        >
          <Focus className="w-3.5 h-3.5" />
          <span>{isolated ? 'Isolated' : 'Isolate'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSpotterMode((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
            spotterMode
              ? 'bg-[#1C1917] text-[#FFFDF8] shadow-sm'
              : 'text-[#1C1917] hover:bg-[#EFE9DD]'
          }`}
        >
          {spotterMode ? (
            <EyeOff className="w-3.5 h-3.5" />
          ) : (
            <Eye className="w-3.5 h-3.5" />
          )}
          <span>{spotterMode ? 'Spotter On' : 'Spotter'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Reset View"
          className="p-2 rounded-full text-[#5C544B] hover:text-[#1C1917] hover:bg-[#EFE9DD] transition-all duration-200 hover:-rotate-45 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}