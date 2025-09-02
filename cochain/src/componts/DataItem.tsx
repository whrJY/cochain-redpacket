
// 数据项显示组件
const DataItem: React.FC<{ title: string; data: any; isArray?: boolean }> = ({ title, data, isArray = false }) => {
  const formatValue = (field: string, value: any): string => {
    if (!value) return 'N/A';
    // 时间戳格式化
    if (field.includes('timestamp') || field.includes('Timestamp')) {
      
      const date = new Date(parseInt(value) * 1000);
      return `${value} (${date.toLocaleString('zh-CN')})`;
    }
    
    // 数值格式化 (可能是 Wei)
    if (field === 'value' || field === 'balance' || field.includes('amount')) {
      try {
        const num = parseFloat(value);
        // if (!isNaN(num) && num > 1000000000000000000) {
          const ether = num / 1000000000000000000;
          return `${value} (≈ ${ether.toFixed(6)} ETH)`;
        // }
      } catch (e) {console.log(e)}
    }
    
    return value.toString();
  };

  const renderFieldValue = (field: string, value: any) => {
    const isAddress = field.includes('address') || field.includes('Address') || 
                     field === 'from' || field === 'to' || field === 'user' || field === 'contract';
    const isHash = field.includes('hash') || field.includes('Hash') || field === 'id';
    
    if (isAddress) {
      return (
        <code className="bg-cyan-100 text-cyan-800 px-2 py-1 rounded text-xs break-all">
          {value}
        </code>
      );
    }
    
    if (isHash) {
      return (
        <code className="bg-amber-100 text-amber-800 px-2 py-1 rounded text-xs break-all">
          {value}
        </code>
      );
    }
    
    return <span className="text-gray-700">{formatValue(field, value)}</span>;
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4">
        <div className="flex items-center gap-2">
          <h4 className="text-lg font-semibold">
            {title} {isArray && Array.isArray(data) && `(共 ${data.length} 条记录)`}
          </h4>
        </div>
      </div>
      
      <div className="p-4">
        {isArray && Array.isArray(data) ? (
          <div className="space-y-4">
            {data.slice(0, 10).map((item, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg border-l-4 border-blue-400">
                <div className="flex items-center gap-2 mb-3">
                  <strong className="text-gray-800">记录 {index + 1}</strong>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(item).map(([field, value]) => (
                    <div key={field} className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600 mb-1">{field}:</span>
                      {renderFieldValue(field, value)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {data.length > 10 && (
              <p className="text-gray-500 italic text-center py-2">
                ... 还有 {data.length - 10} 条记录
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(data).map(([field, value]) => (
              <div key={field} className="flex flex-col">
                <span className="text-sm font-medium text-gray-600 mb-2">{field}:</span>
                {renderFieldValue(field, value)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataItem;