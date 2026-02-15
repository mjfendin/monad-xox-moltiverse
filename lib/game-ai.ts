import type { DifficultyConfig } from "./game-config"

export type CellValue = "" | "X" | "O"

export interface GameResult {
  type: "win" | "lose" | "draw"
  winningCells: number[]
}

function getWinPatterns(gridSize: number, winLength: number): number[][] {
  const patterns: number[][] = []

  // Rows
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col <= gridSize - winLength; col++) {
      const pattern: number[] = []
      for (let k = 0; k < winLength; k++) {
        pattern.push(row * gridSize + col + k)
      }
      patterns.push(pattern)
    }
  }

  // Columns
  for (let col = 0; col < gridSize; col++) {
    for (let row = 0; row <= gridSize - winLength; row++) {
      const pattern: number[] = []
      for (let k = 0; k < winLength; k++) {
        pattern.push((row + k) * gridSize + col)
      }
      patterns.push(pattern)
    }
  }

  // Diagonal (top-left to bottom-right)
  for (let row = 0; row <= gridSize - winLength; row++) {
    for (let col = 0; col <= gridSize - winLength; col++) {
      const pattern: number[] = []
      for (let k = 0; k < winLength; k++) {
        pattern.push((row + k) * gridSize + (col + k))
      }
      patterns.push(pattern)
    }
  }

  // Diagonal (top-right to bottom-left)
  for (let row = 0; row <= gridSize - winLength; row++) {
    for (let col = winLength - 1; col < gridSize; col++) {
      const pattern: number[] = []
      for (let k = 0; k < winLength; k++) {
        pattern.push((row + k) * gridSize + (col - k))
      }
      patterns.push(pattern)
    }
  }

  return patterns
}

export function checkGameResult(
  board: CellValue[],
  gridSize: number,
  winLength: number
): GameResult | null {
  const patterns = getWinPatterns(gridSize, winLength)

  for (const pattern of patterns) {
    const first = board[pattern[0]]
    if (first && pattern.every((idx) => board[idx] === first)) {
      return {
        type: first === "X" ? "win" : "lose",
        winningCells: pattern,
      }
    }
  }

  if (!board.includes("")) {
    return { type: "draw", winningCells: [] }
  }

  return null
}

function findWinningMove(
  board: CellValue[],
  player: CellValue,
  gridSize: number,
  winLength: number
): number | null {
  const patterns = getWinPatterns(gridSize, winLength)

  for (const pattern of patterns) {
    const values = pattern.map((idx) => board[idx])
    const playerCount = values.filter((v) => v === player).length
    const emptyCount = values.filter((v) => v === "").length

    if (playerCount === winLength - 1 && emptyCount === 1) {
      const emptyIdx = pattern[values.indexOf("")]
      return emptyIdx
    }
  }
  return null
}

function findThreatMove(
  board: CellValue[],
  player: CellValue,
  gridSize: number,
  winLength: number
): number | null {
  const patterns = getWinPatterns(gridSize, winLength)

  for (const pattern of patterns) {
    const values = pattern.map((idx) => board[idx])
    const playerCount = values.filter((v) => v === player).length
    const emptyCount = values.filter((v) => v === "").length

    if (playerCount === winLength - 2 && emptyCount === 2) {
      const emptyIndices = pattern.filter((idx) => board[idx] === "")
      return emptyIndices[0]
    }
  }
  return null
}

function getStrategicMove(board: CellValue[], gridSize: number): number | null {
  const center = Math.floor(gridSize / 2)
  const centerIdx = center * gridSize + center

  // Take center if available
  if (board[centerIdx] === "") return centerIdx

  // For even grids, check center-adjacent
  if (gridSize % 2 === 0) {
    const centerCells = [
      center * gridSize + center,
      center * gridSize + (center - 1),
      (center - 1) * gridSize + center,
      (center - 1) * gridSize + (center - 1),
    ]
    for (const idx of centerCells) {
      if (idx >= 0 && idx < board.length && board[idx] === "") return idx
    }
  }

  // Take corners
  const corners = [
    0,
    gridSize - 1,
    (gridSize - 1) * gridSize,
    gridSize * gridSize - 1,
  ]
  const availableCorners = corners.filter((idx) => board[idx] === "")
  if (availableCorners.length > 0) {
    return availableCorners[Math.floor(Math.random() * availableCorners.length)]
  }

  return null
}

export function getAIMove(
  board: CellValue[],
  config: DifficultyConfig,
  level: number
): number {
  const { gridSize, winLength, aiBaseSkill, aiSkillIncrement, aiMaxSkill } = config
  const emptyIndices = board
    .map((cell, index) => (cell === "" ? index : -1))
    .filter((index) => index !== -1)

  if (emptyIndices.length === 0) return -1

  const aiSkillLevel = Math.min(aiBaseSkill + (level - 1) * aiSkillIncrement, aiMaxSkill)

  if (Math.random() < aiSkillLevel) {
    // Smart move priority:
    // 1. Try to win
    const winMove = findWinningMove(board, "O", gridSize, winLength)
    if (winMove !== null) return winMove

    // 2. Block player from winning
    const blockMove = findWinningMove(board, "X", gridSize, winLength)
    if (blockMove !== null) return blockMove

    // 3. Build threat (two in a row)
    const threatMove = findThreatMove(board, "O", gridSize, winLength)
    if (threatMove !== null) return threatMove

    // 4. Block player threat
    const blockThreatMove = findThreatMove(board, "X", gridSize, winLength)
    if (blockThreatMove !== null) return blockThreatMove

    // 5. Strategic position
    const strategicMove = getStrategicMove(board, gridSize)
    if (strategicMove !== null) return strategicMove
  }

  // Random move
  return emptyIndices[Math.floor(Math.random() * emptyIndices.length)]
}

export function getAISkillPercent(config: DifficultyConfig, level: number): number {
  return Math.round(
    Math.min(
      config.aiBaseSkill + (level - 1) * config.aiSkillIncrement,
      config.aiMaxSkill
    ) * 100
  )
}
