"use client"

import { DIFFICULTY_CONFIGS, type Difficulty, type Character } from "@/lib/game-config"
import { ArrowLeft, Grid3X3, LayoutGrid, Grid2x2X as Grid2x2Plus } from "lucide-react"

interface DifficultySelectProps {
  character: Character
  onSelect: (difficulty: Difficulty) => void
  onBack: () => void
}

const difficultyIcons: Record<Difficulty, typeof Grid3X3> = {
  easy: Grid3X3,
  normal: LayoutGrid,
  hard: Grid2x2Plus,
}

const difficultyColors: Record<Difficulty, string> = {
  easy: "from-emerald-500 to-emerald-600",
  normal: "from-amber-500 to-amber-600",
  hard: "from-red-500 to-red-600",
}

export function DifficultySelect({ character, onSelect, onBack }: DifficultySelectProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-5">
      <div className="w-full max-w-md animate-fade-in">
        <div className="rounded-xl bg-card p-6 shadow-lg">
          <div className="mb-2 flex items-center">
            <button
              onClick={onBack}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-card-foreground"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-6 text-center">
            <div className="mb-3 flex items-center justify-center gap-3">
              <img
                src={character.image || "/placeholder.svg"}
                alt={character.name}
                className="h-12 w-12 rounded-full border-3 border-primary object-cover"
                crossOrigin="anonymous"
              />
              <div className="text-left">
                <div className="text-sm font-bold text-card-foreground">{character.name}</div>
                <div className="text-xs text-muted-foreground">Ready for battle!</div>
              </div>
            </div>
            <h2 className="mb-1 text-2xl font-bold text-primary">Select Difficulty</h2>
            <p className="text-sm text-muted-foreground">
              Choose your battlefield size
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {(Object.entries(DIFFICULTY_CONFIGS) as [Difficulty, typeof DIFFICULTY_CONFIGS[Difficulty]][]).map(
              ([key, config]) => {
                const Icon = difficultyIcons[key]
                const gradient = difficultyColors[key]
                return (
                  <button
                    key={key}
                    onClick={() => onSelect(key)}
                    className="group flex items-center gap-4 rounded-xl border-2 border-muted bg-card p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                  >
                    <div
                      className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="text-lg font-bold text-card-foreground">{config.label}</div>
                      <div className="text-sm text-muted-foreground">{config.description}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Time: {config.timeLimit}s | Win: {config.winLength} in a row
                      </div>
                    </div>
                  </button>
                )
              }
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
