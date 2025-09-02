import { useAccount, useWriteContract,usePublicClient, useWaitForTransactionReceipt, useWatchContractEvent, useReadContract } from "wagmi";
import { useState, useEffect } from "react";
import { formatEther } from "viem";
import WalletHeader from './componts/WalletHeader'
import contractJson from "./lib/RedPacket.json";
import RedPacketCard from './componts/RedPacketCard'
import SendRedPacket from './componts/SendRedPacket'
import { parseEther } from 'viem';
import BigNumber from "bignumber.js";

import './App.css'

const RED_PACKET_ADDRESS = contractJson.networks['11155111'].address;
const redPacketABI = contractJson.abi;
type RedPacketInfo = {
  id:BigNumber;
  remainAmount: BigNumber;
  remainCount: BigNumber;
  totalAmount: BigNumber;
  totalCount: BigNumber;
  creator: string;
  message: string;
};

function App() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [redPackets, setRedPackets] = useState<RedPacketInfo[]>([])

  //查询交易数据
  const { address, isConnected } = useAccount()
  //创建红包
  const {
    writeContract: creatContract,
    data: creatHash,
    error: createError,
    isPending: isCreating
  } = useWriteContract();
  const { isLoading: isCreateConfirming } = useWaitForTransactionReceipt({
    hash: creatHash
  });
  // 读取合约状态
  const { data: nextPacketID, refetch: refetchNextID } = useReadContract({
    address: RED_PACKET_ADDRESS as `0x${string}`,
    abi: redPacketABI,
    functionName: 'nextPacketID',
  });
  useWatchContractEvent({
    address: RED_PACKET_ADDRESS as `0x${string}`,
    abi: redPacketABI,
    eventName: 'RedPacketCreated',
    onLogs(logs) {
      logs.forEach(log => {
        const { packetId, sender, amount, count, message } = log.args;
        console.log('红包创建事件:', { packetId, sender, amount, count, message });
        const newPacket: RedPacketInfo = { id: packetId, creator: sender, totalAmount: amount, totalCount: count, message,remainAmount: amount, remainCount: count };
        setRedPackets(prev => [...prev, newPacket]);
        alert('红包创建成功');
        setShowCreateModal(false)
        refetchNextID();
      })
    }
  });
  //创建红包
  const createRedPacket = (isSubmit: boolean, amount?: string, count?: string, message?: string) => {
    console.log('创建红包', count, amount, message);
    if (isSubmit) {
      // 处理创建成功逻辑
      console.error('创建红包', count, amount, message);
      try {
        if (!count || BigInt(count) <= 0) {
          alert('请输入有效的红包数量');
          return;
        }
        if (!amount || Number(amount) <= 0) {
          alert('请输入有效的红包金额');
          return;
        }
        creatContract({
          address: RED_PACKET_ADDRESS as `0x${string}`,
          abi: redPacketABI,
          functionName: 'createPacket',
          args: [
            BigInt(count),
            message,
          ],
          value: parseEther(amount)
        });
      } catch (error) {
        console.error('创建红包失败:', error);
      }
    } else {
      setShowCreateModal(false);
    }
  };

  const publicClient = usePublicClient();
  // 获取事件日志
  const fetchRedPacketEvents = async () => {
    if (!publicClient) return;
    try {
      // 查询 RedPacketCreated 事件
      const logs = await publicClient.getLogs({
        address: RED_PACKET_ADDRESS as `0x${string}`,
        event: {
          type: 'event',
          name: 'RedPacketCreated',
          inputs: [
            { indexed: true, name: 'packetID', type: 'uint256' },
            { indexed: true, name: 'sender', type: 'address' },
            { indexed: false, name: 'amount', type: 'uint256' },
            { indexed: false, name: 'count', type: 'uint256' },
            { indexed: false, name: 'message', type: 'string' }
          ]
        },
        fromBlock: 'earliest',
        toBlock: 'latest'
      });
      console.log(`📊 从事件日志中获取到 ${logs} 个红包创建记录`);
      // 取最新的10个红包
      const recentLogs = logs.slice(-10).reverse();
      const packetIds = recentLogs.map(log => log.args.packetID);
      // 批量查询当前状态
      const currentStates = await Promise.all(
        packetIds.map(async (id) => {
          try {
            const result = await publicClient.readContract({
              address: RED_PACKET_ADDRESS as `0x${string}`,
              abi: redPacketABI,
              functionName: 'getPacketInfo',
              args: [id]
            });
            const [remainAmount, remainCount, totalAmount, totalCount, creator, message] = result;
            const redP:RedPacketInfo = {
              id,
              creator,
              totalAmount,
              remainAmount,
              totalCount,
              remainCount,
              message,
            };
            return redP;
          } catch (error) {
            console.error(`获取红包 #${id} 状态失败:`, error);
            return null;
          }
        })
      );
      const validPackets = currentStates.filter(Boolean);
      setRedPackets(validPackets as RedPacketInfo[]);
      
    } catch (error) {
      console.error('获取红包事件失败:', error);
    }
  };
  useEffect(() => {
    fetchRedPacketEvents();
  }, [publicClient]);
  //抢红包
  const {
    writeContract: claimContract,
    data: claimHash,
    isPending: isClaiming,
    error: claimError
  } = useWriteContract();
  const { isLoading: isClaimConfirming,error: claimConfirmError } = useWaitForTransactionReceipt({
    hash: claimHash
  });
  useEffect(() => {
    if (claimConfirmError) {
             const errorMessage = claimConfirmError.message || claimConfirmError.toString();

      console.log('抢红包失败:', claimConfirmError,errorMessage);
      alert('抢红包失败！'+ errorMessage);
    }
  }, [claimConfirmError]);
  useEffect(() => {
    if (claimError) {
       const errorMessage = claimError.message || claimError.toString();
      console.log('抢红包失败:2222', errorMessage,claimError);
      alert('claimError'+ errorMessage);
    }
  }, [claimError]);
  const handleClaimPacket = (packetId: BigNumber) => {
    claimContract({
      address: RED_PACKET_ADDRESS as `0x${string}`,
      abi: redPacketABI,
      functionName: 'claimPacket',
      args: [
        packetId
      ]
    });
  }
  // 🔔 监听红包被抢事件
  useWatchContractEvent({
    address: RED_PACKET_ADDRESS as `0x${string}`,
    abi: redPacketABI,
    eventName: 'RedPacketClaimed',
    onLogs(logs) {
      logs.forEach((log) => {
        const { claimer, packetID, amount } = log.args;
        console.log('红包被抢事件:', log.args);
        const packetIdNum = packetID as BigNumber;
        const amountEth = formatEther(amount);
        // 更新红包状态
        setRedPackets(prev => prev.map(packet => {
          if (packet.id === packetIdNum) {
            const newRemainingCount = BigNumber.max(0,new BigNumber(packet.remainCount).minus(1));
            const newRemainingAmount = new BigNumber(packet.remainAmount).minus(amount);
            return {
              ...packet,
              remainCount: newRemainingCount,
              remainAmount: newRemainingAmount
            };
          }
          return packet;
        }));
        
        // 显示通知
        if (claimer.toLowerCase() === address?.toLowerCase()) {
          alert(`🎊 恭喜！你抢到了 ${amountEth} ETH！`);
        } else {
          alert(`😮 ${claimer.slice(0,6)}...${claimer.slice(-4)} 抢了红包 #${packetID}`);
        }
      });
    },
  });
  return (
    <>
      <WalletHeader />
      {/* 页面主要内容 */}
      {isConnected && <main className="min-h-screen bg-gray-50">

        {/* 发红包按钮 */}
        <div className="text-center mb-8 mt-8">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-red-500 mt-8 hover:bg-red-600 text-white px-8 py-3 rounded-full font-semibold text-lg shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            🎁 发红包
          </button>
        </div>

        <div className="text-sm text-gray-600">
          当前红包数: #{nextPacketID ? (Number(nextPacketID) - 1).toString() : '0'}
        </div>
        {/* 红包列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {redPackets.map((packet) => (
            <RedPacketCard
              key={packet.id.toString()}
              packet={packet}
              onClaim={handleClaimPacket}
              userAddress={address}
              isLoading={isClaiming || isClaimConfirming}
            />
          ))}
        </div>

        {/* 发红包 */}
        {showCreateModal && <SendRedPacket writeError={createError?.message} isConfirming={isCreateConfirming} isPending={isCreating} createRedPacket={createRedPacket} />
        }
      </main>
      }
    </>
  )
}

export default App
