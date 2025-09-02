import { useAccount, useWriteContract, useWaitForTransactionReceipt, useSendTransaction } from "wagmi";
import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { parseEther } from "viem";
import WalletHeader from './componts/WalletHeader'
import DataItem from './componts/DataItem'
import TransferUI from './componts/TransferUI'
import tranferABI from "./lib/SimpleTransfer.json";
import './App.css'
const contractAddress = '0x24f14f1770e01cbc1e79135974bb2e857f5d99a2'
// 定义交易记录类型
interface Transaction {
  hash: string;
  from: string;
  to: string | null;
  value: string; // ETH 格式
  gasUsed: string; // 实际消耗的 gas
  gasPrice: string; // gwei 格式
  blockNumber: number | null;
  blockTimestamp: string; // 格式化后的时间
  status: "success" | "failed" | "pending";
}

function App() {
  const [isContract, setIsContract] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [results, setResults] = useState([] as Transaction[])
  const [contractResults, setContractResults] = useState([] as { [key: string]: string }[])

  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();

  // 2. 监听交易确认状态（可选）
  const { isLoading: isConfirming, data: receipt } = useWaitForTransactionReceipt({
    hash, // 传入从 data 拿到的哈希
  });
  const {
    sendTransaction, // 发送交易的函数
    data: txHash, // 交易哈希
    isPending: isPending1, // 交易是否正在处理中
    error: writeError1,// 错误信息
  } = useSendTransaction();

  const executeTransfer = async (address: string, amount: string) => {
    const amountWei = parseEther(amount);
    setMessage('')
    if (isContract) {
      try {
        const contractABI = tranferABI.abi;
        console.log('Amount in Wei:', amountWei);
        //使用wagmi实现合约转账
        writeContract({
          address: contractAddress,
          abi: contractABI,
          functionName: 'transfer',
          args: [address as `0x${string}`],
          value: amountWei,
        })
      } catch (error) {
        setError('合约调用失败: ' + error?.message)
      }
    } else {
      // 处理 ETH 转账逻辑
      // 发送原生代币转账交易
      sendTransaction({
        to: address as `0x${string}`, // 接收地址
        value: amountWei, // 转账金额（wei 单位）
      });
    }
  }

  useEffect(() => {
    if (hash) {
      // 交易已提交，可在这里执行后续操作（如跳转区块浏览器）
      console.log("交易哈希生成：", hash, writeError, isConfirming);
      setMessage(`交易已提交，哈希：${hash}`);
    }
  }, [hash]);
  // 监听错误
  useEffect(() => {
    if (error) {
      setMessage(`交易失败：${(error as Error).message}`);
    }
  }, [error]);

  useEffect(() => {
    console.log("交易已确认：", receipt);
    if (receipt) {
      //交易已确认
      if (receipt?.status === 'success') {
        setMessage(`交易已确认，区块号：${receipt.blockNumber}`);
      }
    }
  }, [receipt]);

  useEffect(() => {
    if (txHash) {
      // 交易已提交，可在这里执行后续操作（如跳转区块浏览器）
      setMessage(`交易已提交，哈希：${txHash},稍后确认`);
    }
  }, [txHash]);

  useEffect(() => {
    if (writeError1) {
      setMessage(`交易失败：${(writeError1 as Error).message}`);
    }
  }, [writeError1]);

  //查询交易数据
  const executeQuery = () => {
    console.log('Executing query...');
    setLoading(true)
    if (!isContract) {
      etherFetchTransferList()
    } else {
      graphFetchTransferList()
    }
    setLoading(false)
  }
  const { address, isConnected } = useAccount()
  useEffect(() => {
    setResults([])
  }, [address])
  // 1. 初始化 Provider
  const provider = new ethers.JsonRpcProvider('https://sepolia.infura.io/v3/a2e3a5dbfdee484291acc25fc70cd816', 'sepolia');
  async function etherFetchTransferList() {
    const latestBlock = await provider.getBlockNumber();
    const startBlock = Math.max(0, latestBlock - 500);

    const txList: Transaction[] = [];
    for (let i = startBlock; i <= latestBlock; i++) {
      const block = await provider.getBlock(i, true);//true包含详情
      if (!block || !block.transactions) continue;
      console.log("交易记录，区块号：", i, block.transactions.length);
      for (const tx of block.transactions) {
        if (tx.from && tx.from.toLowerCase() === address.toLowerCase()) {
          console.log("交易记录，区块号：", tx);
          let status: "success" | "failed" | "pending" = "pending";
          if (tx.blockNumber) {
            const receipt = await provider.getTransactionReceipt(tx.hash);
            status = receipt?.status === 1 ? "success" : "failed";
          }
          const blockTimestamp = provider.getBlock(tx.blockNumber);
          txList.push({
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: ethers.formatEther(tx.value), // wei → ETH
            gasUsed: tx.gasLimit?.toString() || "0",
            gasPrice: tx.gasPrice ? ethers.formatUnits(tx.gasPrice, "gwei") : "0", // wei → gwei
            blockNumber: tx.blockNumber || null,
            blockTimestamp: blockTimestamp ? blockTimestamp : "未知时间",
            status,
          });
        }
        if (txList.length >= 3) break; // 限制最多3条
      }
      if (txList.length >= 3) break; // 限制最多3条
    }
    setResults(txList);
    console.log("ETH 交易列表：", txList);
  }
  // The Graph 配置
  // GraphQL 查询定义
  const GET_ALL_TRANSFERS = `
    query GetTransfers($first: Int!) {
      transfers(
        first: $first
        orderBy: blockTimestamp
        orderDirection: desc
      ) {
        id
        from
        to
        amount
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `;
  const GRAPH_URL = 'https://api.studio.thegraph.com/query/119312/simple-graph-test/version/latest';
  const AUTH_TOKEN = '79fb68f13ef71454385f271f11f610fa';
  async function graphFetchTransferList() {
    const response = await fetch(GRAPH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`,
      },
      body: JSON.stringify({ query: GET_ALL_TRANSFERS, variables: { first: 10 } })
    });
    const data = await response.json();
    console.log("The Graph 查询结果：", data);
    setContractResults(data.data.transfers);
  }

  return (
    <>
      <WalletHeader />
      {/* 页面主要内容 */}
     {isConnected && <main className="min-h-screen bg-gray-50">

        <div className="max-w-7xl mx-auto py-8 px-4">
          {/* 设计两个切换按钮 */}
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setIsContract(false)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${!isContract
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              📤 ETH 转账
            </button>
            <button
              onClick={() => setIsContract(true)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${isContract
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              📋 合约调用
            </button>
          </div>
          <TransferUI turnLoading={isPending || isPending1 || isConfirming} message={message} executeTransfer={executeTransfer} />
          {/* 查询按钮 */}
          <div className="mt-6 flex justify-between items-center">
            <button
              onClick={executeQuery}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
            >
              {loading ? (
                <>
                  查询中...
                </>
              ) : (
                <>
                  查询数据
                </>
              )}
            </button>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-red-700 font-medium">{error}</span>
            </div>
          </div>
        )}

        {/* 查询结果 */}
        {!isContract && results && (
          <div className="space-y-6">
            {/* 数据结果 */}
            {Object.entries(results).map(([key, data]) => (
              <DataItem
                key={key}
                title={key}
                data={data}
                isArray={Array.isArray(data)}
              />
            ))}
          </div>
        )}
        {isContract && contractResults && (
          <div className="space-y-6">
            {/* 数据结果 */}
            {Object.entries(contractResults).map(([key, data]) => (
              <DataItem
                key={key}
                title={key}
                data={data}
                isArray={Array.isArray(data)}
              />
            ))}
          </div>
        )}

      </main>} 
    </>
  )
}

export default App
