import React, { useState } from 'react';

const OptimizedTransferUI: React.FC<{turnLoading:boolean,message:string,executeTransfer:(add:string,amount:string)=>void}> = ({turnLoading,message,executeTransfer}) => {
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  // 验证地址格式
  const isValidAddress = (address:string) => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  };
  // 验证金额
  const isValidAmount = (amt:string) => {
    return amt && !isNaN(parseFloat(amt)) && parseFloat(amt) > 0;
  };

  const canTransfer = isValidAddress(toAddress) && isValidAmount(amount);

  return (
    <div className=" bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 主要转账表单 */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100 backdrop-blur-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* 接收地址输入 */}
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  接收钱包地址
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    placeholder="0x..."
                    className={`w-full px-4 py-4 pl-12 border-2 rounded-xl transition-all duration-200 outline-none font-mono text-sm ${
                      toAddress
                        ? isValidAddress(toAddress)
                          ? 'border-green-300 bg-green-50 focus:border-green-500 focus:ring-4 focus:ring-green-100'
                          : 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-4 focus:ring-red-100'
                        : 'border-gray-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'
                    }`}
                  />
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className={`w-5 h-5 ${
                      toAddress
                        ? isValidAddress(toAddress) ? 'text-green-500' : 'text-red-500'
                        : 'text-gray-400'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  
                  {/* 地址验证状态指示 */}
                  {toAddress && (
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                      {isValidAddress(toAddress) ? (
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      ) : (
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* 地址格式提示 */}
                <div className="mt-2">
                  {toAddress && !isValidAddress(toAddress) && (
                    <p className="text-red-600 text-xs flex items-center gap-1">
                      请输入有效的以太坊地址格式
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 金额输入 */}
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  转账金额 (ETH)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="转账金额"
                    className={`w-full px-4 py-4 pr-16 border-2 rounded-xl transition-all duration-200 outline-none text-lg ${
                      amount
                        ? isValidAmount(amount)
                          ? 'border-green-300 bg-green-50 focus:border-green-500 focus:ring-4 focus:ring-green-100'
                          : 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-4 focus:ring-red-100'
                        : 'border-gray-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'
                    }`}
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                    <span className="text-gray-500 font-semibold">ETH</span>
                  </div>
                </div>
                {/* 金额验证提示 */}
                <div className="mt-2">
                  {amount && !isValidAmount(amount) && (
                    <p className="text-red-600 text-xs flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      请输入有效的金额
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* 转账按钮 */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={()=>executeTransfer(toAddress,amount)}
              disabled={!canTransfer || turnLoading}
              className={`px-8 py-2 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center gap-3 ${
                !canTransfer || turnLoading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl transform hover:scale-105 active:scale-95'
              }`}
            >
              {turnLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  处理中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  确认转账
                </>
              )}
            </button>
          </div>
          {/* 成功/错误消息 */}
          {(message) && (
            <div className={`mb-6 mt-4 p-4 rounded-xl border-2 ${
              message 
                && 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center gap-3">
                {message && (
                  <>
                    <span className="text-gray-500 font-medium whitespace-normal word-break-break-all">{message}</span>
                  </>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default OptimizedTransferUI;