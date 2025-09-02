import  { useState } from "react";
import { formatEther } from "viem";
import { useDisconnect, useAccount, useConnect, useBalance, useSwitchChain } from "wagmi";
import { cn } from "../lib/utils"; // 确保这个路径正确

const WalletHeader = () => {
  const { connectors, connect, isPending: isConnecting } = useConnect()
  const { disconnect } = useDisconnect()
  const { chain, address, isConnected } = useAccount()
  const { switchChain } = useSwitchChain()
  const [showNetworkDropdown, setShowNetworkDropdown] = useState(false)
  const [showWalletDropdown, setShowWalletDropdown] = useState(false)

  const { data: balance, isLoading: balanceLoading } = useBalance({
    address: address,
  })

  // 格式化余额显示
  const formatBalance = () => {
    if (balanceLoading) return "..."
    if (!balance) return "0"

    const formattedValue = parseFloat(formatEther(balance.value)).toFixed(4)
    return `${formattedValue} ${balance.symbol}`
  }

  // 格式化地址显示
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  // 复制地址到剪贴板
  const copyAddress = async () => {
    if (address) {
      try {
        await navigator.clipboard.writeText(address)
        alert('地址已复制到剪贴板')
      } catch (err) {
        console.error('复制失败:', err)
      }
    }
  }
  // 网络配置
  const networks = [
    { id: 1, name: "Ethereum Mainnet", isTestnet: false, color: "bg-blue-500", icon: "🔷" },
    { id: 11155111, name: "Sepolia Testnet", isTestnet: true, color: "bg-orange-500", icon: "🧪" },
    { id: 1337, name: "Local Host", isTestnet: true, color: "bg-purple-400", icon: "🧪" },
  ]

  const currentNetwork = networks.find(n => n.id === chain?.id)
  const handleSwitchNetwork = async (chainId: number) => {
    try {
      await switchChain({ chainId })
      console.log('网络切换成功!==')
    } catch (error) {
      console.error('网络切换失败:', error)
    }
  }
  // 找到 MetaMask 连接器
  const metaMaskConnector = connectors.find(connector =>
    connector.name.toLowerCase().includes('metamask')
  )

  return (
    <nav className="w-full bg-background border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo/Brand 区域 */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                数据上链
              </h1>
            </div>
          </div>

          {/* 钱包连接区域 - 右侧 */}
          <div className="flex items-center gap-3">
            {isConnected ? (
              <>
                {/* 网络切换按钮 */}
                <div className="relative">
                  <button
                    onClick={() => setShowNetworkDropdown(!showNetworkDropdown)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg  text-sm font-medium transition-all hover:scale-105",
                      "bg-muted"
                    )}
                  >
                    <span>{currentNetwork?.name || `Chain ${chain?.id}` || "Unknown"}</span>
                    <svg
                      className={cn(
                        "w-4 h-4 transition-transform",
                        showNetworkDropdown ? 'rotate-180' : ''
                      )}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* 网络下拉菜单 */}
                  {showNetworkDropdown && (
                    <div className="absolute top-full right-0 mt-2 bg-card rounded-lg shadow-xl border border-border py-2 w-64 z-50">
                      <div className="px-4 py-2 border-b border-border">
                        <h3 className="text-sm font-semibold text-foreground">选择网络</h3>
                      </div>

                      {/* 主网 */}
                      <div className="px-4 py-2">
                        <h4 className="text-xs font-medium text-muted-foreground mb-2">主网</h4>
                        {networks
                          .filter(network => !network.isTestnet)
                          .map((network) => (
                            <button
                              key={network.id}
                              onClick={() => {
                                handleSwitchNetwork(network.id)
                                setShowNetworkDropdown(false)
                              }}
                              className={cn(
                                "w-full flex items-center gap-3 px-3 py-2 text-left rounded-lg transition-colors",
                                chain?.id === network.id
                                  ? "bg-primary/10 text-primary ring-2 ring-primary/20"
                                  : "hover:bg-accent text-foreground"
                              )}
                            >
                              <span className="text-lg">{network.icon}</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium">{network.name}</div>
                              </div>
                              {chain?.id === network.id && (
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              )}
                            </button>
                          ))
                        }
                      </div>

                      {/* 测试网 */}
                      <div className="px-4 py-2 border-t border-border">
                        <h4 className="text-xs font-medium text-muted-foreground mb-2">测试网</h4>
                        {networks
                          .filter(network => network.isTestnet)
                          .map((network) => (
                            <button
                              key={network.id}
                              onClick={() => {
                                handleSwitchNetwork(network.id)
                                setShowNetworkDropdown(false)
                              }}
                              className={cn(
                                "w-full flex items-center gap-3 px-3 py-2 text-left rounded-lg transition-colors",
                                chain?.id === network.id
                                  ? "bg-orange-50 text-orange-700 ring-2 ring-orange-200 dark:bg-orange-950/20 dark:text-orange-400"
                                  : "hover:bg-accent text-foreground"
                              )}
                            >
                              <span className="text-lg">{network.icon}</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium">{network.name}</div>
                              </div>
                              {chain?.id === network.id && (
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              )}
                            </button>
                          ))
                        }
                      </div>
                    </div>
                  )}
                </div>

                {/* 钱包信息 */}
                <div className="relative">
                  <button
                    onClick={() => setShowWalletDropdown(!showWalletDropdown)}
                    className={cn(
                      "flex items-center gap-3 bg-accent hover:bg-accent/80 rounded-lg px-4 py-2 transition-colors border border-border"
                    )}
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white">
                      🦊
                    </div>
                    <div className="text-left hidden sm:block">
                      <div className="text-sm font-medium text-foreground">
                        {address && formatAddress(address)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatBalance()}
                      </div>
                    </div>
                    <svg
                      className={cn(
                        "w-4 h-4 text-muted-foreground transition-transform",
                        showWalletDropdown ? 'rotate-180' : ''
                      )}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* 钱包下拉菜单 */}
                  {showWalletDropdown && (
                    <div className="absolute top-full right-0 mt-2 bg-card rounded-lg shadow-xl border border-border py-2 w-64 z-50">
                      <div className="px-4 py-3 border-b border-border">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-lg">
                            🦊
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground">MetaMask 已连接</div>
                            <div className="text-xs text-muted-foreground">
                              {currentNetwork?.name || `Chain ${chain?.id}`}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-2">
                        <button
                          onClick={copyAddress}
                          className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          <div>
                            <div className="text-sm text-foreground">复制地址</div>
                            <div className="text-xs text-muted-foreground">{address && formatAddress(address)}</div>
                          </div>
                        </button>
                      </div>

                      <div className="border-t border-border p-2">
                        <button
                          onClick={() => {
                            disconnect()
                            setShowWalletDropdown(false)
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-destructive/10 rounded-lg transition-colors text-destructive"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          <span className="text-sm font-medium">断开连接</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* 未连接状态 - 只显示 MetaMask 连接按钮 */
              <div className="flex items-center gap-2">
                {metaMaskConnector && (
                  <button
                    onClick={() => connect({ connector: metaMaskConnector })}
                    disabled={isConnecting}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      isConnecting
                        ? "bg-muted text-muted-foreground"
                        : "bg-orange-500 hover:bg-orange-600 text-white shadow-sm hover:shadow-md"
                    )}
                  >
                    <span className="text-lg">🦊</span>
                    <span className="hidden sm:inline">
                      {isConnecting ? "连接中..." : "连接 MetaMask"}
                    </span>
                  </button>
                )}

                {/* 如果没有找到 MetaMask 连接器，显示提示 */}
                {!metaMaskConnector && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-muted-foreground">
                    <span className="text-lg">🦊</span>
                    <span className="text-sm">请安装 MetaMask</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 点击外部关闭下拉菜单 */}
      {(showNetworkDropdown || showWalletDropdown) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNetworkDropdown(false)
            setShowWalletDropdown(false)
          }}
        />
      )}
    </nav>
  )
}

export default WalletHeader