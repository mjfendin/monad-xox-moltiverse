export async function POST(req: Request) {
  try {
    const { walletAddress, betAmount, difficulty } = await req.json()

    // Validate inputs
    if (!walletAddress || !betAmount || !difficulty) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    if (betAmount < 1 || betAmount > 100) {
      return Response.json(
        { error: "Bet amount must be between 1 and 100 MON" },
        { status: 400 }
      )
    }

    console.log("[v0] Bet submission:", { walletAddress, betAmount, difficulty })

    // In production, this would:
    // 1. Create a transaction to transfer MON from wallet to smart contract
    // 2. Store bet data (game state, timestamp, amount)
    // 3. Return transaction hash

    // For now, return a simulated response
    const transactionHash = `0x${Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("")}`

    return Response.json({
      success: true,
      transactionHash,
      betAmount,
      difficulty,
      status: "pending",
      message: "Bet submitted successfully. Waiting for blockchain confirmation...",
    })
  } catch (error) {
    console.error("[v0] Bet submission error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to submit bet" },
      { status: 500 }
    )
  }
}
