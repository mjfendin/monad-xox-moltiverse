export const MONAD_CONFIG = {
  chainId: 143,
  rpcUrl: "https://rpc.monad.xyz",
  explorerUrl: "https://monadvision.com",
  tokenAddress: "0xD1213C84f14aB98cD8e97aEd0fCF9afeEc3d7777",
  tokenUrl: "https://nad.fun/tokens/0xD1213C84f14aB98cD8e97aEd0fCF9afeEc3d7777",
  chainName: "Monad Mainnet",
} as const

export type Difficulty = "easy" | "normal" | "hard"

export interface DifficultyConfig {
  label: string
  gridSize: number
  winLength: number
  timeLimit: number
  aiBaseSkill: number
  aiSkillIncrement: number
  aiMaxSkill: number
  description: string
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: "Easy",
    gridSize: 3,
    winLength: 3,
    timeLimit: 90,
    aiBaseSkill: 0.5,
    aiSkillIncrement: 0.08,
    aiMaxSkill: 0.85,
    description: "3x3 Grid - Classic mode",
  },
  normal: {
    label: "Normal",
    gridSize: 4,
    winLength: 4,
    timeLimit: 120,
    aiBaseSkill: 0.65,
    aiSkillIncrement: 0.09,
    aiMaxSkill: 0.92,
    description: "4x4 Grid - Extended battle",
  },
  hard: {
    label: "Hard",
    gridSize: 5,
    winLength: 4,
    timeLimit: 150,
    aiBaseSkill: 0.85,
    aiSkillIncrement: 0.08,
    aiMaxSkill: 0.98,
    description: "5x5 Grid - Ultimate challenge",
  },
}

export interface Character {
  id: string
  image: string
  name: string
  description: string
}

export const CHARACTERS: Character[] = [
  {
    id: "monad",
    image: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/ThDjYa2t7Q81/monad-SZ3hIu0scTd7kNmmEkV4mWeDggCiX4.jpg?UmQz",
    name: "Monad",
    description: "Layer 1 blockchain 10,000 TPS",
  },
  {
    id: "keone",
    image: "https://remix.gg/blob/ThDjYa2t7Q81/keone-bg-U5pTlUf2bX-M5TrSNl3iu0XH6LoUOg1m2CLdCBG9O.webp?Ys9D",
    name: "Keone",
    description: "Cofounder & CEO",
  },
  {
    id: "mikeweb",
    image: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/ThDjYa2t7Q81/mikeweb-QllzKme3UrOtcPUo5m2hjyqWeqlflH.jpg?pIAA",
    name: "Mike Web",
    description: "Community Team Monad",
  },
  {
    id: "johnw",
    image: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/ThDjYa2t7Q81/John%20W.%20Rich%20Kid-GU5oKwmjEE0DR7H9P88musiIHexkLy.png?4IDr",
    name: "John W. Rich Kid",
    description: "Memes on Monad",
  },
  {
    id: "pipeline",
    image: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/ThDjYa2t7Q81/pipeline-988yx0dEXBY8pOlIs3rU2BXq5nhi9c.jpg?0FNo",
    name: "Pipeline",
    description: "The Monad Media Machine",
  },
  {
    id: "eunice",
    image: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/ThDjYa2t7Q81/Eunice-JfyyyFyQjDPDmTQUZkOcPIIFyMQY3I.jpg?lX44",
    name: "Eunice",
    description: "Cofounder & COO",
  },
]

export const BG_IMAGE = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/ThDjYa2t7Q81/bgmonad-FOHUTi0cA7cyh7xep0JCzYo0FUN3S8.jpg?Wpzb"
