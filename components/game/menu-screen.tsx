"use client"

import { BG_IMAGE, MONAD_CONFIG } from "@/lib/game-config"
import { ExternalLink } from "lucide-react"

interface MenuScreenProps {
  onStart: () => void
}

export function MenuScreen({ onStart }: MenuScreenProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-5">
      <div className="w-full max-w-md animate-fade-in">
        <div className="rounded-xl bg-card p-6 shadow-lg">
          <div className="mb-6 text-center">
            <h1 className="mb-2 text-3xl font-bold text-primary">MONAD XOX</h1>
            <p className="text-sm text-muted-foreground">Monad For Everything</p>
          </div>

          <div className="mb-6 flex justify-center">
            <img
              src={BG_IMAGE || "/placeholder.svg"}
              alt="Monad XOX"
              className="h-20 w-20 rounded-full border-4 border-primary object-cover shadow-lg"
              crossOrigin="anonymous"
            />
          </div>

          <p className="mb-6 text-center text-sm text-muted-foreground">
            Choose your character and battle against an increasingly intelligent AI agent!
            Play on Easy (3x3), Normal (4x4), or Hard (5x5) grids.
          </p>

          <div className="mb-4 rounded-lg bg-primary/10 p-3">
            <div className="mb-1 text-center text-xs font-semibold text-primary">
              Powered by Monad Mainnet
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span>Chain ID: {MONAD_CONFIG.chainId}</span>
              <span className="text-border">|</span>
              <a
                href={MONAD_CONFIG.tokenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-secondary hover:underline"
              >
                Token <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <button
            onClick={onStart}
            className="w-full rounded-lg bg-gradient-to-r from-primary to-primary/80 px-6 py-3 font-bold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
          >
            Start Game
          </button>
        </div>

        <div className="mt-4 text-center text-xs text-foreground/60">
          <a
            href={MONAD_CONFIG.explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground/80"
          >
            Monad Explorer <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}
