"use client"

import { useState, useEffect } from "react"
import { useGame } from "@/hooks/use-game"
import { MenuScreen } from "@/components/game/menu-screen"
import { CharacterSelect } from "@/components/game/character-select"
import { DifficultySelect } from "@/components/game/difficulty-select"
import { BettingScreen } from "@/components/game/betting-screen"
import { GameScreen } from "@/components/game/game-screen"
import { ResultsScreen } from "@/components/game/results-screen"
import { WalletButton } from "@/components/game/wallet-button"
import { AIAgentChat } from "@/components/game/ai-agent-chat"

export default function Page() {
  const [monBalance, setMonBalance] = useState(0)
  const [isBettingLoading, setIsBettingLoading] = useState(false)
  
  const { state, goToMenu, selectCharacter, selectDifficulty, placeBet, handleCellClick, continueGame, restartGame, setScreen } = useGame()

  // Fetch MON balance from wallet
  useEffect(() => {
    const fetchMonBalance = async () => {
      try {
        if (typeof window === "undefined" || !window.ethereum) return
        
        const accounts = (await window.ethereum.request({
          method: "eth_accounts",
        })) as string[]
        
        if (!accounts || accounts.length === 0) {
          setMonBalance(0)
          return
        }
        
        const balance = (await window.ethereum.request({
          method: "eth_getBalance",
          params: [accounts[0], "latest"],
        })) as string
        
        const balanceInMon = Number.parseInt(balance, 16) / 1e18
        setMonBalance(parseFloat(balanceInMon.toFixed(4)))
        console.log("[v0] MON balance updated:", balanceInMon.toFixed(4))
      } catch (err) {
        console.error("[v0] Failed to fetch MON balance:", err)
      }
    }
    
    fetchMonBalance()
    
    // Refresh every 5 seconds
    const interval = setInterval(fetchMonBalance, 5000)
    return () => clearInterval(interval)
  }, [])

  // Auto-transition to results screen when game ends
  useEffect(() => {
    if (state.screen === "playing" && state.gameResult && !state.gameActive) {
      const timer = setTimeout(() => {
        setScreen("results")
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [state.screen, state.gameResult, state.gameActive, setScreen])

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-[#4c1d95] via-[#5b21b6] to-[#1d4ed8]">
      {/* Top Bar */}
      <div className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <button
          onClick={goToMenu}
          className="text-sm font-bold text-foreground/80 transition-colors hover:text-foreground"
        >
          MONAD XOX
        </button>
        <WalletButton />
      </div>

      {/* Screens */}
      {state.screen === "menu" && (
        <MenuScreen onStart={() => setScreen("character-select")} />
      )}

      {state.screen === "character-select" && (
        <CharacterSelect
          onSelect={selectCharacter}
          onBack={goToMenu}
        />
      )}

      {state.screen === "difficulty-select" && state.playerCharacter && (
        <DifficultySelect
          character={state.playerCharacter}
          onSelect={selectDifficulty}
          onBack={() => setScreen("character-select")}
        />
      )}

      {state.screen === "betting" && state.playerCharacter && state.aiCharacter && state.difficulty && (
        <BettingScreen
          difficulty={state.difficulty}
          playerCharacter={state.playerCharacter.name}
          playerImage={state.playerCharacter.image}
          aiCharacter={state.aiCharacter.name}
          aiImage={state.aiCharacter.image}
          monBalance={monBalance}
          onBetPlaced={(amount) => {
            setIsBettingLoading(true)
            setTimeout(() => {
              placeBet(amount)
              setIsBettingLoading(false)
            }, 500)
          }}
          onBack={() => setScreen("difficulty-select")}
          isLoading={isBettingLoading}
        />
      )}

      {state.screen === "playing" && (
        <GameScreen
          state={state}
          onCellClick={handleCellClick}
          onContinue={continueGame}
          onRestart={restartGame}
          onHome={goToMenu}
        />
      )}

      {state.screen === "results" && state.playerCharacter && state.aiCharacter && state.gameResult && (
        <ResultsScreen
          result={
            state.gameResult.type === "win"
              ? "win"
              : state.gameResult.type === "lose"
                ? "loss"
                : "draw"
          }
          playerCharacter={state.playerCharacter.name}
          playerImage={state.playerCharacter.image}
          aiCharacter={state.aiCharacter.name}
          aiImage={state.aiCharacter.image}
          betAmount={state.betAmount}
          payout={
            state.gameResult.type === "win"
              ? state.betAmount * (state.difficulty === 'easy' ? 1.4 : state.difficulty === 'normal' ? 1.6 : 1.8)
              : state.gameResult.type === "draw"
                ? state.betAmount
                : 0
          }
          difficulty={state.difficulty}
          level={state.level}
          onContinue={continueGame}
          onHome={goToMenu}
          isLoading={false}
        />
      )}

      {/* AI Agent Chat Floating Button */}
      <AIAgentChat />
    </main>
  )
}
