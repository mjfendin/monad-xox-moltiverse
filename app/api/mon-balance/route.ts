const RPC_URL = "https://rpc.monad.xyz"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const address = url.searchParams.get("address")

  if (!address || address.length !== 42) {
    return Response.json({ balance: "0", error: "Invalid address" }, { status: 400 })
  }

  try {
    console.log("[v0] Fetching MON balance for:", address)

    const response = await fetch(RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now(),
        method: "eth_getBalance",
        params: [address, "latest"],
      }),
    })

    const json = await response.json()
    
    if (json.error) {
      console.error("[v0] RPC error:", json.error)
      return Response.json({ balance: "0", error: "RPC error" }, { status: 500 })
    }

    const balanceHex = json.result
    console.log("[v0] Balance hex result:", balanceHex)

    if (!balanceHex || balanceHex === "0x0" || /^0x0+$/.test(balanceHex)) {
      return Response.json({ balance: "0" })
    }

    // Convert hex to decimal and divide by 1e18
    const rawBalance = BigInt(balanceHex)
    const balanceInMon = Number(rawBalance) / 1e18
    const formatted = balanceInMon.toFixed(4)

    console.log("[v0] Formatted MON balance:", formatted)
    return Response.json({ balance: formatted })
  } catch (err) {
    console.error("[v0] mon-balance API error:", err)
    return Response.json({ balance: "0", error: "Failed to fetch balance" }, { status: 500 })
  }
}
