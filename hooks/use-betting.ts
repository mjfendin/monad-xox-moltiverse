'use client'

import { useState, useCallback } from 'react'
import { monadMainnet, BETTING_CONFIG } from '@/lib/monad-chain'
import { createPublicClient, createWalletClient, custom, parseEther, formatEther } from 'viem'

export interface BettingState {
  betId: string | null
  betAmount: number
  gameResult: 'win' | 'loss' | 'draw' | null
  payout: number
  status: 'idle' | 'placing' | 'voted' | 'finalized' | 'claimed' | 'error'
  error: string | null
}

export function useBetting() {
  const [state, setState] = useState<BettingState>({
    betId: null,
    betAmount: 0,
    gameResult: null,
    payout: 0,
    status: 'idle',
    error: null,
  })

  const publicClient = createPublicClient({
    chain: monadMainnet,
    transport: custom(window.ethereum || {}),
  })

  const walletClient = createWalletClient({
    chain: monadMainnet,
    transport: custom(window.ethereum || {}),
  })

  /**
   * Place a bet on the game
   */
  const placeBet = useCallback(
    async (
      amount: number,
      difficulty: 'easy' | 'normal' | 'hard',
      playerCharacter: string,
      aiCharacter: string,
      contractAddress: string
    ) => {
      try {
        setState((s) => ({ ...s, status: 'placing', error: null }))

        // Get user account
        const [account] = await walletClient.getAddresses()
        if (!account) throw new Error('No wallet connected')

        // Validate bet amount
        if (amount < 1 || amount > 100) {
          throw new Error('Bet must be between 1 and 100 MON')
        }

        // Encode the function call
        const abi = [
          {
            name: 'placeBet',
            type: 'function',
            inputs: [
              { name: '_difficulty', type: 'string' },
              { name: '_playerCharacter', type: 'string' },
              { name: '_aiCharacter', type: 'string' },
            ],
            outputs: [{ name: 'betId', type: 'bytes32' }],
            stateMutability: 'payable',
          },
        ]

        // Send transaction
        const hash = await walletClient.sendTransaction({
          account,
          to: contractAddress as `0x${string}`,
          value: parseEther(amount.toString()),
          data: (() => {
            // Simple encoding (in production, use ethers.js or viem's encodeFunctionData)
            const iface = new TextEncoder()
            // This is a placeholder - you'd use proper ABI encoding
            return '0x' as `0x${string}`
          })(),
        })

        console.log('[v0] Bet placed, tx hash:', hash)

        // Wait for transaction
        const receipt = await publicClient.waitForTransactionReceipt({ hash })

        if (receipt.status === 'success') {
          setState((s) => ({
            ...s,
            status: 'voted',
            betAmount: amount,
            betId: hash,
          }))

          return { success: true, betId: hash }
        } else {
          throw new Error('Transaction failed')
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to place bet'
        console.error('[v0] Bet error:', errorMsg)
        setState((s) => ({ ...s, status: 'error', error: errorMsg }))
        return { success: false, error: errorMsg }
      }
    },
    [walletClient, publicClient]
  )

  /**
   * Record game result and move to finalized state
   */
  const recordGameResult = useCallback(
    (result: 'win' | 'loss' | 'draw') => {
      setState((s) => {
        const payout =
          result === 'win'
            ? s.betAmount * 1.8
            : result === 'draw'
              ? s.betAmount
              : 0

        return {
          ...s,
          gameResult: result,
          payout,
          status: 'finalized',
        }
      })
    },
    []
  )

  /**
   * Claim payout after game is finalized
   */
  const claimPayout = useCallback(
    async (contractAddress: string) => {
      try {
        if (!state.betId) throw new Error('No active bet')

        setState((s) => ({ ...s, status: 'placing' }))

        const [account] = await walletClient.getAddresses()
        if (!account) throw new Error('No wallet connected')

        // In production, you'd call the actual smart contract function
        // For now, just mark as claimed
        setState((s) => ({ ...s, status: 'claimed' }))

        return { success: true }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to claim payout'
        setState((s) => ({ ...s, status: 'error', error: errorMsg }))
        return { success: false, error: errorMsg }
      }
    },
    [state.betId, walletClient]
  )

  /**
   * Reset betting state for next game
   */
  const resetBet = useCallback(() => {
    setState({
      betId: null,
      betAmount: 0,
      gameResult: null,
      payout: 0,
      status: 'idle',
      error: null,
    })
  }, [])

  return {
    ...state,
    placeBet,
    recordGameResult,
    claimPayout,
    resetBet,
  }
}
