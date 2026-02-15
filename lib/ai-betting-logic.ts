import { BETTING_CONFIG } from './monad-chain'

export interface GameState {
  board: string[]
  playerMoves: number
  aiMoves: number
  gridSize: number
  difficulty: 'easy' | 'normal' | 'hard'
}

export interface AIBettingDecision {
  betAmount: number
  confidence: number
  reasoning: string
}

/**
 * Calculate AI confidence based on current board state
 * Higher confidence = stronger winning position
 */
function calculateBoardConfidence(board: string[], gridSize: number): number {
  let confidence = 0.5 // Base 50% confidence

  // Count current positions
  const playerCount = board.filter((cell) => cell === 'X').length
  const aiCount = board.filter((cell) => cell === 'O').length

  // Winning threshold varies by grid size
  const winThreshold = gridSize === 3 ? 3 : gridSize === 4 ? 4 : 4

  // Check for winning patterns (simplified - counts threatening lines)
  const threats = countWinningLines(board, 'O', gridSize, winThreshold - 1)
  const playerThreats = countWinningLines(board, 'X', gridSize, winThreshold - 1)

  // Boost confidence if AI is ahead on threats
  if (threats > 0) {
    confidence += threats * 0.15
  }

  // Reduce confidence if player has threats
  if (playerThreats > 0) {
    confidence -= playerThreats * 0.1
  }

  // Control confidence between 20% and 95%
  return Math.max(0.2, Math.min(0.95, confidence))
}

/**
 * Count lines that are almost complete (winning)
 */
function countWinningLines(
  board: string[],
  player: 'X' | 'O',
  gridSize: number,
  almostWinCount: number
): number {
  let count = 0
  const winLength = gridSize === 3 ? 3 : 4

  // Check horizontal lines
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col <= gridSize - winLength; col++) {
      let matches = 0
      let empty = 0
      for (let i = 0; i < winLength; i++) {
        const cell = board[row * gridSize + col + i]
        if (cell === player) matches++
        if (cell === '') empty++
      }
      if (matches >= almostWinCount && empty > 0) count++
    }
  }

  // Check vertical lines
  for (let col = 0; col < gridSize; col++) {
    for (let row = 0; row <= gridSize - winLength; row++) {
      let matches = 0
      let empty = 0
      for (let i = 0; i < winLength; i++) {
        const cell = board[(row + i) * gridSize + col]
        if (cell === player) matches++
        if (cell === '') empty++
      }
      if (matches >= almostWinCount && empty > 0) count++
    }
  }

  // Check diagonal lines (top-left to bottom-right)
  for (let row = 0; row <= gridSize - winLength; row++) {
    for (let col = 0; col <= gridSize - winLength; col++) {
      let matches = 0
      let empty = 0
      for (let i = 0; i < winLength; i++) {
        const cell = board[(row + i) * gridSize + (col + i)]
        if (cell === player) matches++
        if (cell === '') empty++
      }
      if (matches >= almostWinCount && empty > 0) count++
    }
  }

  // Check diagonal lines (top-right to bottom-left)
  for (let row = 0; row <= gridSize - winLength; row++) {
    for (let col = winLength - 1; col < gridSize; col++) {
      let matches = 0
      let empty = 0
      for (let i = 0; i < winLength; i++) {
        const cell = board[(row + i) * gridSize + (col - i)]
        if (cell === player) matches++
        if (cell === '') empty++
      }
      if (matches >= almostWinCount && empty > 0) count++
    }
  }

  return count
}

/**
 * Calculate AI bet amount based on game state and difficulty
 * Uses confidence scoring and risk tolerance
 */
export function calculateAIBet(
  gameState: GameState,
  aiBalance: number,
  previousResults?: { wins: number; losses: number; streak: number }
): AIBettingDecision {
  const confidence = calculateBoardConfidence(gameState.board, gameState.gridSize)

  // Base bet amount (5 MON)
  let baseBet = 5

  // Difficulty-based modifiers
  let difficultyMultiplier = 1
  switch (gameState.difficulty) {
    case 'easy':
      difficultyMultiplier = 0.8 // Lower bet on easy
      break
    case 'normal':
      difficultyMultiplier = 1.0
      break
    case 'hard':
      difficultyMultiplier = 1.2 // Higher bet on hard
      break
  }

  // Confidence-based scaling
  const confidenceMultiplier = 0.5 + confidence // Range: 0.7x to 1.45x
  let betAmount = baseBet * difficultyMultiplier * confidenceMultiplier

  // Loss streak reduction (reduce bet on consecutive losses)
  if (previousResults && previousResults.streak < 0) {
    const lossStreakPenalty = 1 - Math.abs(previousResults.streak) * 0.15
    betAmount *= Math.max(0.5, lossStreakPenalty)
  }

  // Win streak increase (slightly boost on consecutive wins)
  if (previousResults && previousResults.streak > 0) {
    const winStreakBoost = 1 + previousResults.streak * 0.1
    betAmount *= winStreakBoost
  }

  // Cap to min/max and available balance
  betAmount = Math.max(1, Math.min(100, betAmount, aiBalance))
  betAmount = Math.floor(betAmount)

  // Ensure we have enough balance
  if (betAmount > aiBalance) {
    betAmount = Math.floor(aiBalance)
  }

  // Generate reasoning
  let reasoning = ''
  if (confidence > 0.7) {
    reasoning = 'Strong position - betting with confidence'
  } else if (confidence > 0.5) {
    reasoning = 'Moderate position - standard bet'
  } else {
    reasoning = 'Weak position - betting cautiously'
  }

  if (previousResults && previousResults.streak > 0) {
    reasoning += ` and on a ${previousResults.streak} win streak`
  } else if (previousResults && previousResults.streak < 0) {
    reasoning += ` recovering from loss streak`
  }

  return {
    betAmount: Math.max(1, betAmount),
    confidence,
    reasoning,
  }
}

/**
 * Validate if a bet amount is legal
 */
export function isValidBetAmount(amount: number): boolean {
  return amount >= 1 && amount <= 100 && Number.isInteger(amount)
}

/**
 * Calculate potential payout
 */
export function calculatePayout(
  betAmount: number,
  result: 'win' | 'loss' | 'draw'
): number {
  switch (result) {
    case 'win':
      return betAmount * 1.8
    case 'draw':
      return betAmount
    case 'loss':
    default:
      return 0
  }
}

/**
 * Track AI betting performance
 */
export interface AIBettingStats {
  totalBets: number
  totalWagered: number
  totalEarnings: number
  totalLosses: number
  winRate: number
  currentBalance: number
}

export function updateAIStats(
  stats: AIBettingStats,
  betAmount: number,
  result: 'win' | 'loss' | 'draw'
): AIBettingStats {
  const payout = calculatePayout(betAmount, result)

  return {
    ...stats,
    totalBets: stats.totalBets + 1,
    totalWagered: stats.totalWagered + betAmount,
    totalEarnings: result === 'win' ? stats.totalEarnings + (payout - betAmount) : stats.totalEarnings,
    totalLosses: result === 'loss' ? stats.totalLosses + betAmount : stats.totalLosses,
    winRate: stats.totalBets > 0 ? (result === 'win' ? (stats.totalBets) / (stats.totalBets + 1) : stats.totalBets / (stats.totalBets + 1)) : 0,
    currentBalance: stats.currentBalance + (payout - betAmount),
  }
}
