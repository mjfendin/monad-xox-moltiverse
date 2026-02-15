'use client'

import { Trophy, Frown, Handshake, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ResultsScreenProps {
  result: 'win' | 'loss' | 'draw'
  playerCharacter: string
  playerImage: string
  aiCharacter: string
  aiImage: string
  betAmount: number
  payout: number
  difficulty: string
  level: number
  onContinue: () => void
  onHome: () => void
  isLoading?: boolean
}

export function ResultsScreen({
  result,
  playerCharacter,
  playerImage,
  aiCharacter,
  aiImage,
  betAmount,
  payout,
  difficulty,
  level,
  onContinue,
  onHome,
  isLoading = false,
}: ResultsScreenProps) {
  const gain = payout - betAmount
  const isWin = result === 'win'
  const isDraw = result === 'draw'
  const isLoss = result === 'loss'

  const resultConfig = {
    win: {
      icon: Trophy,
      title: 'Victory!',
      subtitle: 'You won the match!',
      color: 'text-green-600',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      gainColor: 'text-green-600',
    },
    loss: {
      icon: Frown,
      title: 'Defeat!',
      subtitle: 'You lost this round',
      color: 'text-red-600',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/30',
      gainColor: 'text-red-600',
    },
    draw: {
      icon: Handshake,
      title: 'Draw!',
      subtitle: 'A tied match',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      gainColor: 'text-yellow-600',
    },
  }

  const config = resultConfig[result]
  const Icon = config.icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-w-md w-full rounded-2xl bg-card text-card-foreground shadow-2xl overflow-hidden">
        {/* Result Banner */}
        <div className={cn('px-6 py-8 text-center', config.bgColor)}>
          <Icon className={cn('w-16 h-16 mx-auto mb-4', config.color)} />
          <h2 className={cn('text-3xl font-bold mb-1', config.color)}>{config.title}</h2>
          <p className="text-sm text-muted-foreground">{config.subtitle}</p>
        </div>

        {/* Game Info */}
        <div className="px-6 py-6 space-y-6 border-b border-border">
          {/* Characters */}
          <div className="flex items-center justify-between gap-4">
            <div className="text-center flex-1">
              <img
                src={playerImage}
                alt={playerCharacter}
                className={cn(
                  'w-16 h-16 rounded-full mx-auto mb-2 border-2',
                  isWin ? 'border-green-600' : 'border-muted'
                )}
              />
              <p className="font-semibold text-sm">{playerCharacter}</p>
              <p className="text-xs text-muted-foreground">You</p>
            </div>

            <div className={cn('text-2xl font-bold', config.color)}>
              {isWin ? '✓' : isLoss ? '✗' : '='}
            </div>

            <div className="text-center flex-1">
              <img
                src={aiImage}
                alt={aiCharacter}
                className={cn(
                  'w-16 h-16 rounded-full mx-auto mb-2 border-2',
                  isLoss ? 'border-red-600' : 'border-muted'
                )}
              />
              <p className="font-semibold text-sm">{aiCharacter}</p>
              <p className="text-xs text-muted-foreground">AI</p>
            </div>
          </div>

          {/* Game Details */}
          <div className="grid grid-cols-2 gap-3 text-center text-sm">
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <p className="text-xs text-muted-foreground mb-1">Difficulty</p>
              <p className="font-bold text-primary">{difficulty.toUpperCase()}</p>
            </div>
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <p className="text-xs text-muted-foreground mb-1">Level</p>
              <p className="font-bold text-primary">{level}</p>
            </div>
          </div>
        </div>

        {/* Payout Info */}
        <div className="px-6 py-6 space-y-3 border-b border-border">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Bet Amount</span>
            <span className="font-bold">{betAmount.toFixed(2)} MON</span>
          </div>

          <div className={cn('flex justify-between items-center text-sm p-3 rounded-lg', config.bgColor)}>
            <span className="font-semibold">Payout</span>
            <span className={cn('font-bold text-lg', config.gainColor)}>
              {payout.toFixed(2)} MON
            </span>
          </div>

          {gain !== 0 && (
            <div
              className={cn(
                'flex justify-between items-center text-sm p-2 rounded-lg',
                isWin
                  ? 'bg-green-500/10 text-green-700'
                  : 'bg-red-500/10 text-red-700'
              )}
            >
              <span className="font-medium">{isWin ? 'Profit' : 'Loss'}</span>
              <span className="font-bold">
                {isWin ? '+' : '-'}{Math.abs(gain).toFixed(2)} MON
              </span>
            </div>
          )}

          {isDraw && (
            <p className="text-xs text-center text-muted-foreground pt-2">
              Your bet has been refunded due to the draw.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 py-4 space-y-3">
          <button
            onClick={onContinue}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold bg-primary text-primary-foreground hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isLoading ? 'Processing...' : 'Next Game'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onHome}
            disabled={isLoading}
            className="w-full py-2 px-4 rounded-lg font-semibold bg-muted text-muted-foreground hover:bg-muted/80 transition-colors disabled:opacity-50"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  )
}
