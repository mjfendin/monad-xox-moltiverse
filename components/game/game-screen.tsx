"use client"

import type { GameState } from "@/hooks/use-game"
import { DIFFICULTY_CONFIGS } from "@/lib/game-config"
import { getAISkillPercent } from "@/lib/game-ai"
import { GameBoard } from "./game-board"
import { Trophy, Star, Clock, Home, RotateCcw, ArrowRight, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface GameScreenProps {
  state: GameState
  onCellClick: (index: number) => void
  onContinue: () => void
  onRestart: () => void
  onHome: () => void
}

function StatusBadge({ state }: { state: GameState }) {
  if (!state.gameResult) {
    if (state.isPlayerTurn) {
      return (
        <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-secondary to-secondary/80 px-4 py-2 text-sm font-bold text-secondary-foreground shadow-md">
          <Zap className="h-4 w-4" /> Your Turn
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary/80 px-4 py-2 text-sm font-bold text-primary-foreground shadow-md">
        <Zap className="h-4 w-4 animate-pulse" /> AI Thinking...
      </span>
    )
  }

  if (state.gameResult.type === "win") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-md">
        <Trophy className="h-4 w-4" /> You Win! +500 Points
      </span>
    )
  }
  if (state.gameResult.type === "lose") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-500 to-red-600 px-4 py-2 text-sm font-bold text-white shadow-md">
        AI Wins! Game Over
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2 text-sm font-bold text-white shadow-md">
      Draw!
    </span>
  )
}

export function GameScreen({ state, onCellClick, onContinue, onRestart, onHome }: GameScreenProps) {
  if (!state.difficulty || !state.playerCharacter || !state.aiCharacter) return null

  const config = DIFFICULTY_CONFIGS[state.difficulty]
  const aiSkill = getAISkillPercent(config, state.level)

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg animate-fade-in">
        {/* Stats Bar */}
        <div className="mb-4 flex items-center justify-between rounded-xl bg-card/10 px-4 py-2 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Trophy className="h-4 w-4 text-accent" /> {state.score}
          </div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Star className="h-4 w-4 text-accent" /> Lv.{state.level}
          </div>
          <div
            className={cn(
              "flex items-center gap-1.5 text-sm font-bold",
              state.timeLeft <= 10 ? "text-red-400" : "text-foreground"
            )}
          >
            <Clock className="h-4 w-4" /> {state.timeLeft}s
          </div>
        </div>

        {/* Players */}
        <div className="mb-4 flex items-center justify-between px-2">
          <div className="flex flex-col items-center gap-1">
            <img
              src={state.playerCharacter.image || "/placeholder.svg"}
              alt={state.playerCharacter.name}
              className={cn(
                "h-14 w-14 rounded-full border-3 object-cover shadow-lg transition-all",
                state.isPlayerTurn && state.gameActive ? "border-accent scale-110" : "border-foreground/30"
              )}
              crossOrigin="anonymous"
            />
            <span className="text-xs font-bold text-foreground">{state.playerCharacter.name}</span>
            <span className="text-[10px] text-foreground/60">You</span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-lg font-bold text-foreground/80">VS</span>
            <span className="text-[10px] text-foreground/50">{config.label} Mode</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <img
              src={state.aiCharacter.image || "/placeholder.svg"}
              alt={state.aiCharacter.name}
              className={cn(
                "h-14 w-14 rounded-full border-3 object-cover shadow-lg transition-all",
                !state.isPlayerTurn && state.gameActive ? "border-accent scale-110" : "border-foreground/30"
              )}
              crossOrigin="anonymous"
            />
            <span className="text-xs font-bold text-foreground">{state.aiCharacter.name}</span>
            <span className="text-[10px] text-foreground/60">AI Lv.{state.level}</span>
          </div>
        </div>

        {/* Board */}
        <div className="mb-4 rounded-xl bg-card p-4 shadow-lg">
          <GameBoard
            board={state.board}
            gridSize={config.gridSize}
            winningCells={state.winningCells}
            gameActive={state.gameActive}
            isPlayerTurn={state.isPlayerTurn}
            playerCharacter={state.playerCharacter}
            aiCharacter={state.aiCharacter}
            onCellClick={onCellClick}
          />

          <div className="mt-4 text-center">
            <StatusBadge state={state} />
          </div>
        </div>

        {/* Auto-transition to results screen after 1.5s */}
        {state.gameResult && (
          <div className="mb-4 flex gap-3 animate-slide-up">
            <p className="text-xs text-foreground/50 text-center w-full">
              Loading results screen...
            </p>
          </div>
        )}

        {/* Instructions */}
        <div className="text-center text-xs leading-relaxed text-foreground/50">
          <p>Win: +500 pts, next level | Draw: restart round | Lose: game over</p>
          <p>AI Level {state.level} Intelligence: {aiSkill}%</p>
        </div>
      </div>
    </div>
  )
}
