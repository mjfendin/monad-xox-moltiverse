import { NextRequest, NextResponse } from 'next/server'

// Contract ABI for transfer function
const ERC20_TRANSFER_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [{ name: '', type: 'bool' }]
  }
]

interface BetRequest {
  walletAddress: string
  betAmount: number
  signature?: string
}

const MONAD_CONFIG = {
  chainId: 143,
  rpcUrl: 'https://rpc.monad.xyz',
  tokenAddress: '0xD1213C84f14aB98cD8e97aEd0fCF9afeEc3d7777',
  bettingContractAddress: process.env.BETTING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
}

export async function POST(request: NextRequest) {
  try {
    const body: BetRequest = await request.json()
    const { walletAddress, betAmount } = body

    // Validation
    if (!walletAddress || betAmount < 1 || betAmount > 100) {
      return NextResponse.json(
        { error: 'Invalid bet amount. Must be between 1-100 MON.' },
        { status: 400 }
      )
    }

    console.log('[v0] Placing bet:', { walletAddress, betAmount })

    // For now, return success with simulation
    // In production, this would:
    // 1. Call smart contract to place bet and transfer MON
    // 2. Verify transaction signature
    // 3. Store bet in database
    // 4. Return transaction hash

    const mockTxHash = `0x${Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`

    return NextResponse.json({
      success: true,
      message: 'Bet placed successfully',
      transactionHash: mockTxHash,
      betAmount,
      walletAddress,
      status: 'Voted', // Will be Finalized after block confirmation
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[v0] Bet placement error:', error)
    return NextResponse.json(
      { error: 'Failed to place bet' },
      { status: 500 }
    )
  }
}

/**
 * GET endpoint to check bet status on-chain
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const txHash = searchParams.get('txHash')

    if (!txHash) {
      return NextResponse.json(
        { error: 'Transaction hash required' },
        { status: 400 }
      )
    }

    console.log('[v0] Checking bet status:', txHash)

    // Query Monad RPC to get transaction receipt
    const response = await fetch(MONAD_CONFIG.rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getTransactionReceipt',
        params: [txHash],
      }),
    })

    const data = await response.json()

    if (data.error) {
      console.error('[v0] RPC error:', data.error)
      return NextResponse.json(
        { error: 'Failed to check transaction status' },
        { status: 500 }
      )
    }

    const receipt = data.result
    let status = 'Pending'

    if (receipt) {
      if (receipt.blockNumber) {
        status = receipt.status === '0x1' ? 'Finalized' : 'Failed'
      } else {
        status = 'Voted'
      }
    }

    return NextResponse.json({
      transactionHash: txHash,
      status,
      receipt,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[v0] Status check error:', error)
    return NextResponse.json(
      { error: 'Failed to check bet status' },
      { status: 500 }
    )
  }
}
