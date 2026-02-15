"use client"

import { CHARACTERS, type Character } from "@/lib/game-config"
import { ArrowLeft } from "lucide-react"

interface CharacterSelectProps {
  onSelect: (character: Character) => void
  onBack: () => void
}

export function CharacterSelect({ onSelect, onBack }: CharacterSelectProps) {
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
            <h2 className="mb-1 text-2xl font-bold text-primary">Choose Your Character</h2>
            <p className="text-sm text-muted-foreground">
              Select a champion to represent you in battle
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {CHARACTERS.map((character) => (
              <button
                key={character.id}
                onClick={() => onSelect(character)}
                className="group rounded-xl border-2 border-muted bg-card p-3 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary/5 hover:shadow-md"
              >
                <img
                  src={character.image || "/placeholder.svg"}
                  alt={character.name}
                  className="mx-auto mb-2 h-14 w-14 rounded-full border-3 border-muted object-cover transition-all group-hover:scale-110 group-hover:border-primary"
                  crossOrigin="anonymous"
                />
                <div className="text-sm font-bold text-card-foreground">{character.name}</div>
                <div className="text-xs leading-tight text-muted-foreground">
                  {character.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
