const TOKEN_ADDRESS = "0xD1213C84f14aB98cD8e97aEd0fCF9afeEc3d7777"
const RPC_URL = "https://rpc.monad.xyz"

async function rpcCall(to: string, data: string): Promise<string> {
  const response = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "eth_call",
      params: [{ to, data }, "latest"],
    }),
  })
  const json = await response.json()
  if (json.error) {
    console.log("[v0] RPC error:", JSON.stringify(json.error))
    return "0x0"
  }
  return json.result || "0x0"
}

function decodeAbiString(hex: string): string {
  if (!hex || hex === "0x" || hex.length < 130) return ""
  try {
    const data = hex.slice(2)
    const strLen = Number.parseInt(data.slice(64, 128), 16)
    if (strLen === 0 || strLen > 100) return ""
    const strHex = data.slice(128, 128 + strLen * 2)
    let result = ""
    for (let i = 0; i < strHex.length; i += 2) {
      const code = Number.parseInt(strHex.slice(i, i + 2), 16)
      if (code > 0) result += String.fromCharCode(code)
    }
    return result
  } catch {
    return ""
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const address = url.searchParams.get("address")

  if (!address || address.length !== 42) {
    return Response.json({ balance: "0", symbol: "XOX", decimals: 18 })
  }

  try {
    // Ensure address is correctly formatted
    const cleanAddr = address.toLowerCase().startsWith("0x") 
      ? address.toLowerCase() 
      : `0x${address.toLowerCase()}`
    const paddedAddr = cleanAddr.slice(2).padStart(64, "0")
    const callData = `0x70a08231000000000000000000000000${paddedAddr}`

    console.log("[v0] token-balance API input:", { address, cleanAddr, paddedAddr, callData, TOKEN_ADDRESS })

    // Parallel calls for decimals, symbol, and balanceOf
    const [decimalsHex, symbolHex, balanceHex] = await Promise.all([
      rpcCall(TOKEN_ADDRESS, "0x313ce567"),
      rpcCall(TOKEN_ADDRESS, "0x95d89b41"),
      rpcCall(TOKEN_ADDRESS, callData),
    ])

    console.log("[v0] token-balance RPC responses:", { decimalsHex, symbolHex, balanceHex })

    const decimals = decimalsHex !== "0x0" && decimalsHex !== "0x"
      ? Number.parseInt(decimalsHex, 16)
      : 18

    const symbol = decodeAbiString(symbolHex) || "XOX"

    console.log("[v0] token-balance API parsed:", { address, decimals, symbol, balanceHex })

    // Parse balance
    if (
      !balanceHex ||
      balanceHex === "0x" ||
      balanceHex === "0x0" ||
      /^0x0+$/.test(balanceHex)
    ) {
      return Response.json({ balance: "0", symbol, decimals })
    }

    const rawBalance = BigInt(balanceHex)
    if (rawBalance === 0n) {
      return Response.json({ balance: "0", symbol, decimals })
    }

    const divisor = BigInt(10 ** decimals)
    const whole = rawBalance / divisor
    const remainder = rawBalance % divisor
    const remainderStr = remainder.toString().padStart(decimals, "0").slice(0, 4)
    let formatted = `${whole}.${remainderStr}`
    // Clean trailing zeros
    formatted = formatted.replace(/\.?0+$/, "") || "0"

    return Response.json({ balance: formatted, symbol, decimals })
  } catch (err) {
    console.error("[v0] token-balance API error:", err)
    return Response.json({ balance: "0", symbol: "XOX", decimals: 18 })
  }
}
