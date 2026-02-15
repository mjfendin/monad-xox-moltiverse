"use client"

import type { CellValue } from "@/lib/game-ai"
import type { Character } from "@/lib/game-config"
import { cn } from "@/lib/utils"

interface GameBoardProps {
  board: CellValue[]
  gridSize: number
  winningCells: number[]
  gameActive: boolean
  isPlayerTurn: boolean
  playerCharacter: Character
  aiCharacter: Character
  onCellClick: (index: number) => void
}

export function GameBoard({
  board,
  gridSize,
  winningCells,
  gameActive,
  isPlayerTurn,
  playerCharacter,
  aiCharacter,
  onCellClick,
}: GameBoardProps) {
  const cellSize = gridSize === 3 ? "w-[90px] h-[90px]" : gridSize === 4 ? "w-[72px] h-[72px]" : "w-[60px] h-[60px]"
  const iconSize = gridSize === 3 ? "w-12 h-12" : gridSize === 4 ? "w-10 h-10" : "w-8 h-8"
  const fontSize = gridSize === 3 ? "text-2xl" : gridSize === 4 ? "text-xl" : "text-lg"

  return (
    <div className="flex justify-center">
      <div className="relative">
        {/* Glow border */}
        <div className="animate-border-glow absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-accent via-primary to-secondary opacity-60 blur-sm" />
        <div
          className="relative grid rounded-2xl bg-gradient-to-br from-primary to-primary/70 p-2 shadow-lg"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
        >
          {board.map((cell, index) => {
            const row = Math.floor(index / gridSize)
            const col = index % gridSize
            const isWinning = winningCells.includes(index)
            const isTopLeft = row === 0 && col === 0
            const isTopRight = row === 0 && col === gridSize - 1
            const isBottomLeft = row === gridSize - 1 && col === 0
            const isBottomRight = row === gridSize - 1 && col === gridSize - 1
            const isRightEdge = col === gridSize - 1
            const isBottomEdge = row === gridSize - 1

            return (
              <button
                key={index}
                onClick={() => onCellClick(index)}
                disabled={!gameActive || !isPlayerTurn || cell !== ""}
                className={cn(
                  cellSize,
                  fontSize,
                  "flex items-center justify-center bg-gradient-to-br from-card to-card/90 transition-all duration-200",
                  "shadow-inner hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95",
                  !isRightEdge && "border-r-[3px] border-primary",
                  !isBottomEdge && "border-b-[3px] border-primary",
                  isTopLeft && "rounded-tl-lg",
                  isTopRight && "rounded-tr-lg",
                  isBottomLeft && "rounded-bl-lg",
                  isBottomRight && "rounded-br-lg",
                  isWinning && "animate-winning-pulse bg-gradient-to-br from-accent to-accent/80 shadow-xl",
                  cell !== "" && "cursor-not-allowed",
                  cell === "" && gameActive && isPlayerTurn && "cursor-pointer hover:bg-gradient-to-br hover:from-muted/30 hover:to-muted/20"
                )}
                aria-label={`Cell ${row + 1}, ${col + 1}${cell ? `: ${cell === "X" ? playerCharacter.name : aiCharacter.name}` : ""}`}
              >
                {cell === "X" && (
                  <img
                    src={playerCharacter.image || "/placeholder.svg"}
                    alt={playerCharacter.name}
                    className={cn(iconSize, "rounded-full border-2 border-primary/30 object-cover drop-shadow-md transition-transform hover:scale-110")}
                    crossOrigin="anonymous"
                  />
                )}
                {cell === "O" && (
                  <img
                    src={aiCharacter.image || "/placeholder.svg"}
                    alt={aiCharacter.name}
                    className={cn(iconSize, "rounded-full border-2 border-secondary/30 object-cover drop-shadow-md transition-transform hover:scale-110")}
                    crossOrigin="anonymous"
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
