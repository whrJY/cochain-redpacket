import {formatEther}from 'viem';
import BigNumber from "bignumber.js";

const RedPacketCard: React.FC<{ packet: any; onClaim: (id: BigNumber) => void; userAddress: string | undefined; isLoading: boolean }> = ({ packet, onClaim, userAddress, isLoading }) => {
  const isCreator = packet.creator.toLowerCase() === userAddress?.toLowerCase();
  return (
    <div className={'bg-white rounded-lg shadow-lg p-6 border-2 transition-all duration-300 hover:shadow-xl border-red-200 hover:border-red-400'
    }>
      {/* 红包头部 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="text-2xl mr-2">🧧</span>
          <div>
            <h3 className="font-bold text-lg text-gray-800">#{BigNumber(packet.id).toString()}</h3>
            <p className="text-sm text-gray-500">
              {packet.creator.slice(0, 6)}...{packet.creator.slice(-4)}
            </p>
          </div>
        </div>
        <div className={'px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-600'
        }>
           {(packet.remainCount == 0n) ? '已抢光' : '进行中'}
        </div>
      </div>

      {/* 祝福语 */}
      <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-4 mb-4">
        <p className="text-center text-gray-700 font-medium">"{packet.message}"</p>
      </div>

      {/* 红包信息 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <p className="text-sm text-gray-500">总金额</p>
          <p className="font-bold text-lg text-gray-800">
            {formatEther(packet.totalAmount)} ETH
          </p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">剩余</p>
          <p className="font-bold text-lg text-red-600">
            {BigInt(packet.remainCount).toString()}/{BigInt(packet.totalCount).toString()}
          </p>
        </div>
      </div>

      {/* 剩余金额进度条 */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>剩余金额</span>
          <span>{formatEther(packet.remainAmount)} ETH</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-red-500 to-pink-500 h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${(Number(packet.remainAmount) / Number(packet.totalAmount)) * 100}%` 
            }}
          ></div>
        </div>
      </div>

      {/* 抢红包按钮 */}
      <button
        onClick={() => onClaim(packet.id)}
        disabled={isCreator || isLoading || (BigInt(packet.remainCount) == 0n)}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
          (isCreator|| (BigInt(packet.remainCount) == 0n))
            ? 'bg-blue-100 text-blue-600 cursor-not-allowed border border-blue-300'
            : isLoading
            ? 'bg-yellow-400 text-white cursor-wait'
            : 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600 active:transform active:scale-95'
        }`}
      >
        {isCreator
          ? '👤 自己的红包'
          : isLoading
          ? '⏳ 抢红包中...'
          :(BigInt(packet.remainCount) == 0n)?'已抢光'
          : '🎁 抢红包'}
      </button>
    </div>
  );
}
export default RedPacketCard;