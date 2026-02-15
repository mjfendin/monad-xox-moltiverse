// Debug route to test Monad RPC token balance from server-side
export async function GET(req: Request) {
  const url = new URL(req.url)
  const address = url.searchParams.get("address") || "0x640c8e306fcdff9111948876d7"

  const tokenAddress = "0x4fD8520Fe93Db3efa4EDaa88bB5Ee662F6d17777"
  const rpcUrl = "https://rpc.monad.xyz"

  const results: Record<string, unknown> = {}

  try {
    // 1. Test decimals()
    const decimalsRes = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_call",
        params: [{ to: tokenAddress, data: "0x313ce567" }, "latest"],
      }),
    })
    const decimalsJson = await decimalsRes.json()
    results.decimals_raw = decimalsJson
    if (decimalsJson.result) {
      results.decimals_parsed = Number.parseInt(decimalsJson.result, 16)
    }

    // 2. Test symbol()
    const symbolRes = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "eth_call",
        params: [{ to: tokenAddress, data: "0x95d89b41" }, "latest"],
      }),
    })
    const symbolJson = await symbolRes.json()
    results.symbol_raw = symbolJson

    // 3. Test balanceOf(address) - use the full address from query
    if (address && address.length === 42) {
      const paddedAddress = address.slice(2).toLowerCase().padStart(64, "0")
      const balanceData = `0x70a08231000000000000000000000000${paddedAddress}`

      const balanceRes = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 3,
          method: "eth_call",
          params: [{ to: tokenAddress, data: balanceData }, "latest"],
        }),
      })
      const balanceJson = await balanceRes.json()
      results.balance_raw = balanceJson
      results.balance_data_sent = balanceData

      if (balanceJson.result && balanceJson.result !== "0x" && balanceJson.result !== "0x0") {
        try {
          const rawBal = BigInt(balanceJson.result)
          results.balance_bigint = rawBal.toString()
          const decimals = results.decimals_parsed as number || 18
          const divisor = BigInt(10 ** decimals)
          results.balance_formatted = `${(rawBal / divisor).toString()}.${(rawBal % divisor).toString().padStart(decimals, "0").slice(0, 4)}`
        } catch (e) {
          results.balance_parse_error = String(e)
        }
      }
    }

    results.input_address = address
  } catch (err) {
    results.error = String(err)
  }

  return Response.json(results, {
    headers: { "Access-Control-Allow-Origin": "*" },
  })
}
