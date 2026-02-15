'use client'

import { useState, useCallback } from 'react'
import { ChevronDown, ChevronUp, ArrowLeft, Zap, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BettingScreenProps {
  difficulty: 'easy' | 'normal' | 'hard'
  playerCharacter: string
  playerImage: string
  aiCharacter: string
  aiImage: string
  monBalance: number
  onBetPlaced: (amount: number) => void
  onBack: () => void
  isLoading?: boolean
}

export function BettingScreen({
  difficulty,
  playerCharacter,
  playerImage,
  aiCharacter,
  aiImage,
  monBalance,
  onBetPlaced,
  onBack,
  isLoading = false,
}: BettingScreenProps) {
  const [betAmount, setBetAmount] = useState(5) // Default to 5 MON
  const [showPayout, setShowPayout] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const minBet = 1
  const maxBet = Math.min(100, Math.floor(monBalance))
  
  // Difficulty-based multipliers
  const multiplier = difficulty === 'easy' ? 1.4 : difficulty === 'normal' ? 1.6 : 1.8
  const winPayout = (betAmount * multiplier).toFixed(2)
  const gain = (betAmount * (multiplier - 1)).toFixed(2)
  const isValidBet = betAmount >= minBet && betAmount <= maxBet && betAmount <= monBalance

  const handleIncrementBet = useCallback(() => {
    setBetAmount((prev) => Math.min(prev + 1, maxBet))
  }, [maxBet])

  const handleDecrementBet = useCallback(() => {
    setBetAmount((prev) => Math.max(prev - 1, minBet))
  }, [minBet])

  const handleQuickBet = useCallback((amount: number) => {
    setBetAmount(Math.min(Math.max(amount, minBet), maxBet))
  }, [minBet, maxBet])

  const handleConfirmBet = useCallback(async () => {
    if (!isValidBet) return

    setError(null)
    
    try {
      console.log('[v0] Submitting bet to blockchain:', { betAmount, difficulty })
      
      // Get wallet address
      if (typeof window === "undefined" || !window.ethereum) {
        throw new Error("Wallet not connected")
      }
      
      const accounts = (await window.ethereum.request({
        method: "eth_accounts",
      })) as string[]
      
      if (!accounts || accounts.length === 0) {
        throw new Error("No wallet accounts found")
      }
      
      const walletAddress = accounts[0]
      
      // Submit bet to backend
      const response = await fetch('/api/submit-bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          walletAddress, 
          betAmount,
          difficulty,
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit bet')
      }
      
      console.log('[v0] Bet submitted successfully:', data)
      
      // Now in production, we would wait for transaction confirmation
      // For now, just proceed with the game
      onBetPlaced(betAmount)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to place bet'
      setError(message)
      console.error('[v0] Bet error:', err)
    }
  }, [isValidBet, betAmount, difficulty, onBetPlaced])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-w-md w-full rounded-2xl bg-card text-card-foreground shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold text-center flex-1">Place Your Bet</h2>
          <div className="w-10" /> {/* Spacer for alignment */}
        </div>

        {/* Game Info */}
        <div className="px-6 py-4 border-b border-border space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-center flex-1">
              <img
                src={playerImage}
                alt={playerCharacter}
                className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-primary"
              />
              <p className="font-semibold text-sm">{playerCharacter}</p>
              <p className="text-xs text-muted-foreground">You</p>
            </div>
            <div className="flex flex-col items-center px-4">
              <p className="text-xs font-bold text-primary mb-1">VS</p>
              <p className="text-xs bg-primary/10 text-primary rounded px-2 py-1 font-semibold">
                {difficulty.toUpperCase()}
              </p>
            </div>
            <div className="text-center flex-1">
              <img
                src={aiImage}
                alt={aiCharacter}
                className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-secondary"
              />
              <p className="font-semibold text-sm">{aiCharacter}</p>
              <p className="text-xs text-muted-foreground">AI</p>
            </div>
          </div>

          {/* Balance Info */}
          <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
            <span className="text-sm font-medium">Your Balance</span>
            <span className="font-bold">{monBalance.toFixed(2)} MON</span>
          </div>
        </div>

        {/* Bet Input */}
        <div className="px-6 py-6 space-y-6">
          {/* Bet Amount Selector */}
          <div className="space-y-3">
            <label className="text-sm font-semibold block">Bet Amount (MON)</label>

            <div className="flex items-center gap-2 bg-muted/30 rounded-xl p-3">
              <button
                onClick={handleDecrementBet}
                disabled={betAmount <= minBet || isLoading}
                className="p-1.5 hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
                aria-label="Decrease bet"
              >
                <ChevronDown className="w-5 h-5" />
              </button>

              <input
                type="number"
                value={betAmount}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || minBet
                  setBetAmount(Math.min(Math.max(value, minBet), maxBet))
                }}
                className="flex-1 text-center text-xl font-bold bg-transparent outline-none"
                min={minBet}
                max={maxBet}
                disabled={isLoading}
              />

              <button
                onClick={handleIncrementBet}
                disabled={betAmount >= maxBet || isLoading}
                className="p-1.5 hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
                aria-label="Increase bet"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
            </div>

            {/* Bet Range Info */}
            <p className="text-xs text-muted-foreground text-center">
              Min: {minBet} MON • Max: {maxBet} MON
            </p>
          </div>

          {/* Quick Bet Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {[1, 5, 10, 50].map((amount) => (
              <button
                key={amount}
                onClick={() => handleQuickBet(amount)}
                disabled={amount > maxBet || isLoading}
                className={cn(
                  'py-2 px-2 rounded-lg text-sm font-semibold transition-colors',
                  betAmount === amount && amount <= maxBet
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80 disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                {amount}
              </button>
            ))}
          </div>

          {/* Payout Preview */}
          <button
            onClick={() => setShowPayout(!showPayout)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            <span className="text-sm font-semibold text-primary">Payout Details</span>
            <span className="text-sm font-bold text-primary">{showPayout ? '−' : '+'}</span>
          </button>

          {showPayout && (
            <div className="space-y-2 px-4 py-3 bg-muted/50 rounded-lg text-sm">
              <div className="flex justify-between">
                <span>Win: {winPayout} MON ({multiplier}x)</span>
                <span className="text-green-600 font-semibold">+{gain}</span>
              </div>
              <div className="flex justify-between">
                <span>Loss: 0 MON</span>
                <span className="text-red-600 font-semibold">-{betAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border">
                <span>Draw: {betAmount.toFixed(2)} MON</span>
                <span className="text-yellow-600 font-semibold">Refunded</span>
              </div>
            </div>
          )}

          {/* Confirm Button */}
          <button
            onClick={handleConfirmBet}
            disabled={!isValidBet || isLoading}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold transition-all',
              isValidBet && !isLoading
                ? 'bg-primary text-primary-foreground hover:shadow-lg'
                : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
            )}
          >
            <Zap className="w-5 h-5" />
            {isLoading ? 'Processing...' : `Bet ${betAmount} MON`}
          </button>

          {/* Error messages */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-600 font-semibold">{error}</p>
            </div>
          )}

          {/* Warning if balance insufficient */}
          {monBalance < minBet && (
            <p className="text-xs text-red-600 text-center font-semibold">
              Insufficient balance. You need at least 1 MON.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
