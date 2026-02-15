import { defineChain } from 'viem'

export const monadMainnet = defineChain({
  id: 143,
  name: 'Monad Mainnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Monad',
    symbol: 'MON',
  },
  rpcUrls: {
    default: { http: ['https://rpc.monad.xyz'] },
    public: { http: ['https://rpc.monad.xyz'] },
  },
  blockExplorers: {
    default: { 
      name: 'Monadscan', 
      url: 'https://monadvision.com',
      apiUrl: 'https://monadvision.com/api',
    },
  },
  testnet: false,
})

export const BETTING_CONFIG = {
  minBet: BigInt(1) * BigInt(10 ** 18), // 1 MON
  maxBet: BigInt(100) * BigInt(10 ** 18), // 100 MON
  winMultiplier: 1.8, // 80% gain
  aiBaseBet: BigInt(5) * BigInt(10 ** 18), // 5 MON
  rpcUrl: 'https://rpc.monad.xyz',
  chainId: 143,
}
