import { MONAD_CONFIG } from "./game-config"

export interface WalletState {
  connected: boolean
  address: string | null
  balance: string | null
  chainId: number | null
}

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void
    }
  }
}

export async function connectWallet(): Promise<WalletState> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No wallet detected. Please install MetaMask or a compatible wallet.")
  }

  try {
    // Request account access
    const accounts = (await window.ethereum.request({
      method: "eth_requestAccounts",
    })) as string[]

    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts found")
    }

    // Check and switch to Monad chain
    const chainIdHex = (await window.ethereum.request({
      method: "eth_chainId",
    })) as string

    const currentChainId = Number.parseInt(chainIdHex, 16)

    if (currentChainId !== MONAD_CONFIG.chainId) {
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: `0x${MONAD_CONFIG.chainId.toString(16)}` }],
        })
      } catch (switchError: unknown) {
        // Chain not added, try adding it
        const err = switchError as { code?: number }
        if (err.code === 4902) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: `0x${MONAD_CONFIG.chainId.toString(16)}`,
                chainName: MONAD_CONFIG.chainName,
                nativeCurrency: {
                  name: "MON",
                  symbol: "MON",
                  decimals: 18,
                },
                rpcUrls: [MONAD_CONFIG.rpcUrl],
                blockExplorerUrls: [MONAD_CONFIG.explorerUrl],
              },
            ],
          })
        } else {
          throw switchError
        }
      }
    }

    // Get balance
    const balance = (await window.ethereum.request({
      method: "eth_getBalance",
      params: [accounts[0], "latest"],
    })) as string

    const balanceInMon = Number.parseInt(balance, 16) / 1e18

    return {
      connected: true,
      address: accounts[0],
      balance: balanceInMon.toFixed(4),
      chainId: MONAD_CONFIG.chainId,
    }
  } catch (error) {
    throw error
  }
}

async function rpcCall(to: string, data: string): Promise<string> {
  try {
    // Use the RPC URL directly for reliable calls instead of relying on wallet provider
    const response = await fetch(MONAD_CONFIG.rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_call",
        params: [{ to, data }, "latest"],
      }),
    })
    const json = await response.json()
    if (json.error) {
      console.error("[v0] RPC error:", json.error)
      return "0x0"
    }
    return json.result || "0x0"
  } catch (err) {
    console.error("[v0] RPC fetch error:", err)
    return "0x0"
  }
}

export async function getTokenDecimals(): Promise<number> {
  // ERC-20 decimals() selector = 0x313ce567
  const result = await rpcCall(MONAD_CONFIG.tokenAddress, "0x313ce567")
  if (result === "0x0" || result === "0x") return 18
  return Number.parseInt(result, 16)
}

export async function getTokenSymbol(): Promise<string> {
  // ERC-20 symbol() selector = 0x95d89b41
  const result = await rpcCall(MONAD_CONFIG.tokenAddress, "0x95d89b41")
  if (result === "0x0" || result === "0x" || result.length < 130) return "XOX"
  try {
    // Decode ABI-encoded string: skip 0x + 64 chars (offset) + 64 chars (length), then read hex
    const hexStr = result.slice(2)
    const lengthHex = hexStr.slice(64, 128)
    const strLength = Number.parseInt(lengthHex, 16)
    const dataHex = hexStr.slice(128, 128 + strLength * 2)
    let decoded = ""
    for (let i = 0; i < dataHex.length; i += 2) {
      const charCode = Number.parseInt(dataHex.slice(i, i + 2), 16)
      if (charCode > 0) decoded += String.fromCharCode(charCode)
    }
    return decoded || "XOX"
  } catch {
    return "XOX"
  }
}

export async function getTokenBalance(walletAddress: string): Promise<{ balance: string; symbol: string; decimals: number }> {
  try {
    // Fetch decimals, symbol, and balance in parallel
    const paddedAddress = walletAddress.slice(2).toLowerCase().padStart(64, "0")
    const balanceData = `0x70a08231000000000000000000000000${paddedAddress}`

    console.log("[v0] getTokenBalance called for:", walletAddress)
    console.log("[v0] Token contract:", MONAD_CONFIG.tokenAddress)
    console.log("[v0] balanceOf calldata:", balanceData)

    const [decimals, symbol, balanceResult] = await Promise.all([
      getTokenDecimals(),
      getTokenSymbol(),
      rpcCall(MONAD_CONFIG.tokenAddress, balanceData),
    ])

    console.log("[v0] Token decimals:", decimals)
    console.log("[v0] Token symbol:", symbol)
    console.log("[v0] Balance raw result:", balanceResult)

    if (!balanceResult || balanceResult === "0x" || balanceResult === "0x0" || balanceResult === "0x0000000000000000000000000000000000000000000000000000000000000000") {
      console.log("[v0] Balance is zero or empty")
      return { balance: "0", symbol, decimals }
    }

    // Parse the hex balance with correct decimals
    const rawBalance = BigInt(balanceResult)
    console.log("[v0] Raw balance BigInt:", rawBalance.toString())
    const divisor = BigInt(10 ** decimals)
    const whole = rawBalance / divisor
    const remainder = rawBalance % divisor
    const remainderStr = remainder.toString().padStart(decimals, "0").slice(0, 4)

    const formatted = `${whole.toString()}.${remainderStr}`
    // Remove trailing zeros but keep at least "0"
    const cleaned = formatted.replace(/\.?0+$/, "") || "0"
    console.log("[v0] Formatted balance:", cleaned)

    return { balance: cleaned, symbol, decimals }
  } catch (err) {
    console.error("[v0] Token balance error:", err)
    return { balance: "0", symbol: "XOX", decimals: 18 }
  }
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}
