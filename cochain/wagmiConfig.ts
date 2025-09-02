import {http,createConfig} from 'wagmi'
import { mainnet,sepolia } from "wagmi/chains";

import {  injected,metaMask } from "wagmi/connectors";

// 本地网络配置
  export const localhost = {
  id: 1337, // 常用的本地链ID
  name: 'Localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:7545'], 
    },
    public: {
      http: ['http://127.0.0.1:7545'],
    },
  },
  blockExplorers: {
    default: { name: 'Local Explorer', url: 'http://localhost:7545' },
  },
  testnet: true,
} as const
// const projectId = 'aa242f21d758e258e39d950430115b9c'
export const config = createConfig({
  chains: [mainnet, sepolia, localhost],
  connectors: [
    injected(),
    metaMask(),
    // walletConnect({projectId}),
  ],
  transports:{
    [sepolia.id]: http("https://sepolia.infura.io/v3/a2e3a5dbfdee484291acc25fc70cd816"),
    [mainnet.id]: http(),
    [localhost.id]: http('http://localhost:7545'),
  }
})
