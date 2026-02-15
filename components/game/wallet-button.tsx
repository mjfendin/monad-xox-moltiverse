"use client"

import { useState, useEffect, useCallback } from "react"
import { connectWallet, shortenAddress, type WalletState } from "@/lib/monad"
import { MONAD_CONFIG } from "@/lib/game-config"
import { Wallet, ExternalLink, Copy, Check, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

async function fetchTokenBalance(address: string): Promise<{ balance: string; symbol: string }> {
  try {
    const res = await fetch(`/api/token-balance?address=${address}`)
    if (!res.ok) return { balance: "0", symbol: "XOX" }
    const data = await res.json()
    console.log("[v0] Token balance response:", data)
    return { balance: data.balance || "0", symbol: data.symbol || "XOX" }
  } catch (err) {
    console.error("[v0] fetchTokenBalance error:", err)
    return { balance: "0", symbol: "XOX" }
  }
}

async function fetchMonBalance(address: string): Promise<string> {
  try {
    const res = await fetch(`/api/mon-balance?address=${address}`)
    if (!res.ok) return "0"
    const data = await res.json()
    console.log("[v0] MON balance response:", data)
    return data.balance || "0"
  } catch (err) {
    console.error("[v0] fetchMonBalance error:", err)
    return "0"
  }
}

export function WalletButton() {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    balance: null,
    chainId: null,
  })
  const [tokenBalance, setTokenBalance] = useState<string>("0")
  const [tokenSymbol, setTokenSymbol] = useState<string>("XOX")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  const handleConnect = useCallback(async () => {
    setLoading(true)
    try {
      const state = await connectWallet()
      console.log("[v0] Wallet connected:", state)
      setWallet(state)
      
      if (state.address) {
        // Fetch both MON and XOX balances
        const [monBalance, tokenData] = await Promise.all([
          fetchMonBalance(state.address),
          fetchTokenBalance(state.address),
        ])
        
        console.log("[v0] Balances fetched - MON:", monBalance, "XOX:", tokenData)
        
        // Update wallet state with actual MON balance
        setWallet((prev) => ({
          ...prev,
          balance: monBalance,
        }))
        
        setTokenBalance(tokenData.balance)
        setTokenSymbol(tokenData.symbol)
      }
    } catch (err) {
      console.error("[v0] Wallet connection error:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  const copyAddress = useCallback(() => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [wallet.address])

  // Auto-refresh balances every 10 seconds when connected
  useEffect(() => {
    if (!wallet.connected || !wallet.address) return

    const refreshBalances = async () => {
      try {
        const [monBalance, tokenData] = await Promise.all([
          fetchMonBalance(wallet.address!),
          fetchTokenBalance(wallet.address!),
        ])

        setWallet((prev) => ({
          ...prev,
          balance: monBalance,
        }))

        setTokenBalance(tokenData.balance)
        setTokenSymbol(tokenData.symbol)
      } catch (err) {
        console.error("[v0] Balance refresh error:", err)
      }
    }

    const interval = setInterval(refreshBalances, 10000)
    return () => clearInterval(interval)
  }, [wallet.connected, wallet.address])

  // Listen for account/chain changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return

    const handleAccountsChanged = async (accounts: unknown) => {
      const accs = accounts as string[]
      if (accs.length === 0) {
        setWallet({ connected: false, address: null, balance: null, chainId: null })
        setTokenBalance("0")
        setTokenSymbol("XOX")
      } else {
        const state = await connectWallet()
        console.log("[v0] Account changed:", state)
        setWallet(state)
        if (state.address) {
          // Fetch both balances
          const [monBalance, tokenData] = await Promise.all([
            fetchMonBalance(state.address),
            fetchTokenBalance(state.address),
          ])
          
          setWallet((prev) => ({
            ...prev,
            balance: monBalance,
          }))
          
          setTokenBalance(tokenData.balance)
          setTokenSymbol(tokenData.symbol)
        }
      }
    }

    const handleChainChanged = () => {
      window.location.reload()
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged)
      window.ethereum?.removeListener("chainChanged", handleChainChanged)
    }
  }, [])

  if (!wallet.connected) {
    return (
      <button
        onClick={handleConnect}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-primary/80 px-3 py-2 text-xs font-bold text-primary-foreground shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Wallet className="h-3.5 w-3.5" />
        )}
        {loading ? "Connecting..." : "Connect Wallet"}
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 rounded-lg bg-card/20 px-3 py-2 text-xs font-bold text-foreground backdrop-blur-sm transition-all hover:bg-card/30"
      >
        <div className="h-2 w-2 rounded-full bg-emerald-400" />
        {shortenAddress(wallet.address!)}
      </button>

      {showDropdown && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl bg-card p-4 shadow-xl animate-fade-in">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold text-card-foreground">Wallet</span>
            <div className="flex items-center gap-1 text-[10px] text-emerald-500">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Monad Mainnet
            </div>
          </div>

          <div className="mb-3 flex items-center gap-2 rounded-lg bg-muted/30 p-2">
            <span className="flex-1 truncate text-xs text-card-foreground font-mono">
              {wallet.address}
            </span>
            <button
              onClick={copyAddress}
              className="text-muted-foreground hover:text-card-foreground transition-colors"
              aria-label="Copy address"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="mb-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">MON Balance</span>
              <span className="font-bold text-card-foreground">{wallet.balance} MON</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{tokenSymbol} Balance</span>
              <span className="font-bold text-card-foreground">{tokenBalance} {tokenSymbol}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href={`${MONAD_CONFIG.explorerUrl}/address/${wallet.address}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "flex flex-1 items-center justify-center gap-1 rounded-lg",
                "bg-primary/10 px-3 py-2 text-[10px] font-bold text-primary",
                "transition-colors hover:bg-primary/20"
              )}
            >
              Explorer <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={MONAD_CONFIG.tokenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "flex flex-1 items-center justify-center gap-1 rounded-lg",
                "bg-secondary/10 px-3 py-2 text-[10px] font-bold text-secondary",
                "transition-colors hover:bg-secondary/20"
              )}
            >
              Token <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
