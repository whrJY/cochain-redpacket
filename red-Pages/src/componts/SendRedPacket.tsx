import React, { useState } from 'react';
const SendRedPacket: React.FC<{writeError?: string, isConfirming: boolean, isPending: boolean, createRedPacket: (
        cancle:boolean,
        amount?: string,
        count?: string,
        message?: string
    ) => void }> = ({ writeError,isConfirming, isPending, createRedPacket }) => {
    // 创建红包表单状态
    const [createForm, setCreateForm] = useState({
        amount: '',
        count: '',
        message: ''
    });
    const submitRedPacket = () => {
        console.log('创建红包',createForm);
        if (!createForm.amount || !createForm.count || Number(createForm.count) <= 0 || !createForm.message) {
            alert('请填写完整的红包信息');
        console.log('请填写完整的红包信息',createForm);

            return;
        }
        createRedPacket(true, createForm.amount, createForm.count, createForm.message);
    };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white rounded-lg p-6 w-80 mx-4">
                <h2 className="text-xl font-bold text-center mb-4 text-red-600">发红包</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">总金额</label>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={createForm.amount}
                            onChange={(e) => setCreateForm(prev => ({ ...prev, amount: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">红包个数</label>
                        <input
                            type="number"
                            placeholder="1"
                            value={createForm.count}
                            onChange={(e) => setCreateForm(prev => ({ ...prev, count: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">祝福语</label>
                        <input
                            type="text"
                            placeholder="恭喜发财，大吉大利！"
                            value={createForm.message}
                            onChange={(e) => setCreateForm(prev => ({ ...prev, message: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>
                </div>
                <div className="flex gap-3 mt-6">
                    <button
                        onClick={() => createRedPacket(false)}
                        className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                    >
                        取消
                    </button>
                    <button
                        onClick={submitRedPacket}
                        disabled={isPending || isConfirming}
                        className={`flex-1 py-4 px-6 rounded-lg font-medium text-white transition-all ${isPending || isConfirming
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-red-600 hover:bg-red-700 active:transform active:scale-95'
                            }`}
                    >
                        {isPending ? '确认交易中...' :
                            isConfirming ? '等待确认中...' :
                                '发红包'}
                    </button>
                </div>
            </div>
            {writeError && <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-md line-clamp-1">
                {writeError}
            </div>}
        </div>
    )
};

export default SendRedPacket;

