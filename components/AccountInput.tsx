
import React, { useState } from 'react';

interface Props {
  onAdd: (names: string[]) => void;
}

const AccountInput: React.FC<Props> = ({ onAdd }) => {
  const [input, setInput] = useState('');

  const handleSubmit = () => {
    const names = input
      .split(/[\n,，]/)
      .map(n => n.trim())
      .filter(n => n.length > 0);
    if (names.length > 0) {
      onAdd(names);
      setInput('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">批量添加公众号</h3>
      <textarea
        className="w-full h-32 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none text-sm bg-slate-50"
        placeholder="输入公众号名称，每行一个或用逗号隔开..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button
        onClick={handleSubmit}
        className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-md hover:shadow-emerald-200/50 flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
        添加到列表
      </button>
    </div>
  );
};

export default AccountInput;
