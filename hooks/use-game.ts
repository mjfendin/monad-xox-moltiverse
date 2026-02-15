"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import type { CellValue, GameResult } from "@/lib/game-ai"
import { checkGameResult, getAIMove } from "@/lib/game-ai"
import type { Difficulty, Character } from "@/lib/game-config"
import { DIFFICULTY_CONFIGS, CHARACTERS } from "@/lib/game-config"

export type GameScreen = "menu" | "character-select" | "difficulty-select" | "betting" | "playing" | "results" | "game-over"

export interface GameState {
  screen: GameScreen
  board: CellValue[]
  isPlayerTurn: boolean
  gameActive: boolean
  score: number
  level: number
  timeLeft: number
  playerCharacter: Character | null
  aiCharacter: Character | null
  difficulty: Difficulty | null
  gameResult: GameResult | null
  winningCells: number[]
  totalWins: number
  totalLosses: number
  totalDraws: number
  // Betting state
  betAmount: number
  betActive: boolean
  playerPayout: number
  aiPayout: number
}

function selectRandomAI(excludeId: string): Character {
  const available = CHARACTERS.filter((c) => c.id !== excludeId)
  return available[Math.floor(Math.random() * available.length)]
}

export function useGame() {
  const [state, setState] = useState<GameState>({
    screen: "menu",
    board: [],
    isPlayerTurn: true,
    gameActive: false,
    score: 0,
    level: 1,
    timeLeft: 0,
    playerCharacter: null,
    aiCharacter: null,
    difficulty: null,
    gameResult: null,
    winningCells: [],
    totalWins: 0,
    totalLosses: 0,
    totalDraws: 0,
    betAmount: 0,
    betActive: false,
    playerPayout: 0,
    aiPayout: 0,
  })

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(
    (timeLimit: number) => {
      clearTimer()
      setState((prev) => ({ ...prev, timeLeft: timeLimit }))
      timerRef.current = setInterval(() => {
        setState((prev) => {
          if (prev.timeLeft <= 1) {
            clearTimer()
            return {
              ...prev,
              timeLeft: 0,
              gameActive: false,
              gameResult: { type: "draw", winningCells: [] },
              totalDraws: prev.totalDraws + 1,
            }
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 }
        })
      }, 1000)
    },
    [clearTimer]
  )

  const initBoard = useCallback(
    (difficulty: Difficulty, keepState?: Partial<GameState>) => {
      const config = DIFFICULTY_CONFIGS[difficulty]
      const totalCells = config.gridSize * config.gridSize
      setState((prev) => ({
        ...prev,
        board: Array(totalCells).fill(""),
        isPlayerTurn: true,
        gameActive: true,
        gameResult: null,
        winningCells: [],
        ...keepState,
      }))
      startTimer(config.timeLimit)
    },
    [startTimer]
  )

  const goToMenu = useCallback(() => {
    clearTimer()
    setState({
      screen: "menu",
      board: [],
      isPlayerTurn: true,
      gameActive: false,
      score: 0,
      level: 1,
      timeLeft: 0,
      playerCharacter: null,
      aiCharacter: null,
      difficulty: null,
      gameResult: null,
      winningCells: [],
      totalWins: 0,
      totalLosses: 0,
      totalDraws: 0,
      betAmount: 0,
      betActive: false,
      playerPayout: 0,
      aiPayout: 0,
    })
  }, [clearTimer])

  const selectCharacter = useCallback((character: Character) => {
    setState((prev) => ({
      ...prev,
      screen: "difficulty-select",
      playerCharacter: character,
    }))
  }, [])

  const selectDifficulty = useCallback(
    (difficulty: Difficulty) => {
      const playerChar = state.playerCharacter
      if (!playerChar) return
      const ai = selectRandomAI(playerChar.id)

      // Move to betting screen instead of directly to playing
      setState((prev) => ({
        ...prev,
        screen: "betting",
        difficulty,
        aiCharacter: ai,
      }))
    },
    [state.playerCharacter]
  )

  const placeBet = useCallback(
    (betAmount: number) => {
      const config = DIFFICULTY_CONFIGS[state.difficulty!]
      const totalCells = config.gridSize * config.gridSize

      setState((prev) => ({
        ...prev,
        screen: "playing",
        betAmount,
        betActive: true,
        board: Array(totalCells).fill(""),
        isPlayerTurn: true,
        gameActive: true,
        score: 0,
        level: 1,
        gameResult: null,
        winningCells: [],
        playerPayout: 0,
        aiPayout: 0,
      }))
      if (state.difficulty) {
        const config = DIFFICULTY_CONFIGS[state.difficulty]
        startTimer(config.timeLimit)
      }
    },
    [state.difficulty, startTimer]
  )

  const handleCellClick = useCallback(
    (index: number) => {
      if (!state.gameActive || !state.isPlayerTurn || state.board[index] !== "" || !state.difficulty) return

      const config = DIFFICULTY_CONFIGS[state.difficulty]
      const newBoard = [...state.board]
      newBoard[index] = "X"

      const result = checkGameResult(newBoard, config.gridSize, config.winLength)

      if (result) {
        clearTimer()
        setState((prev) => ({
          ...prev,
          board: newBoard,
          gameActive: false,
          gameResult: result,
          winningCells: result.winningCells,
          isPlayerTurn: false,
          score: result.type === "win" ? prev.score + 500 : prev.score,
          level: result.type === "win" ? prev.level + 1 : prev.level,
          totalWins: result.type === "win" ? prev.totalWins + 1 : prev.totalWins,
          totalLosses: result.type === "lose" ? prev.totalLosses + 1 : prev.totalLosses,
          totalDraws: result.type === "draw" ? prev.totalDraws + 1 : prev.totalDraws,
        }))
        return
      }

      setState((prev) => ({
        ...prev,
        board: newBoard,
        isPlayerTurn: false,
      }))

      // AI move after delay
      setTimeout(() => {
        setState((prev) => {
          if (!prev.gameActive || !prev.difficulty) return prev

          const aiConfig = DIFFICULTY_CONFIGS[prev.difficulty]
          const aiMove = getAIMove(prev.board, aiConfig, prev.level)
          if (aiMove === -1) return prev

          const afterAIBoard = [...prev.board]
          afterAIBoard[aiMove] = "O"

          const aiResult = checkGameResult(afterAIBoard, aiConfig.gridSize, aiConfig.winLength)

          if (aiResult) {
            clearTimer()
            return {
              ...prev,
              board: afterAIBoard,
              gameActive: false,
              gameResult: aiResult,
              winningCells: aiResult.winningCells,
              isPlayerTurn: false,
              totalLosses: aiResult.type === "lose" ? prev.totalLosses + 1 : prev.totalLosses,
              totalDraws: aiResult.type === "draw" ? prev.totalDraws + 1 : prev.totalDraws,
            }
          }

          return {
            ...prev,
            board: afterAIBoard,
            isPlayerTurn: true,
          }
        })
      }, 500)
    },
    [state.gameActive, state.isPlayerTurn, state.board, state.difficulty, clearTimer]
  )

  const continueGame = useCallback(() => {
    if (!state.difficulty || !state.playerCharacter) return
    const ai = selectRandomAI(state.playerCharacter.id)
    setState((prev) => ({ 
      ...prev, 
      screen: "betting",
      aiCharacter: ai, 
      gameResult: null, 
      winningCells: [],
      betAmount: 0,
      playerPayout: 0,
      aiPayout: 0,
    }))
  }, [state.difficulty, state.playerCharacter])

  const restartGame = useCallback(() => {
    if (!state.difficulty || !state.playerCharacter) return
    const ai = selectRandomAI(state.playerCharacter.id)
    setState((prev) => ({
      ...prev,
      screen: "betting",
      aiCharacter: ai,
      score: 0,
      level: 1,
      gameResult: null,
      winningCells: [],
      totalWins: 0,
      totalLosses: 0,
      totalDraws: 0,
      betAmount: 0,
      playerPayout: 0,
      aiPayout: 0,
    }))
  }, [state.difficulty, state.playerCharacter])

  useEffect(() => {
    return () => clearTimer()
  }, [clearTimer])

  return {
    state,
    goToMenu,
    selectCharacter,
    selectDifficulty,
    placeBet,
    handleCellClick,
    continueGame,
    restartGame,
    setScreen: (screen: GameScreen) => setState((prev) => ({ ...prev, screen })),
  }
}
