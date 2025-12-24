
import React, { useState } from 'react';
import { GenerationResult } from '../types';

interface Props {
  result: GenerationResult;
}

const CodeDisplay: React.FC<Props> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'script' | 'req' | 'readme'>('script');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板！');
  };

  const getContent = () => {
    switch (activeTab) {
      case 'script': return result.pythonCode;
      case 'req': return result.requirements;
      case 'readme': return result.readme;
    }
  };

  return (
    <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl">
      <div className="flex bg-slate-800 p-2 gap-2">
        <button
          onClick={() => setActiveTab('script')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'script' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          main.py
        </button>
        <button
          onClick={() => setActiveTab('req')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'req' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          requirements.txt
        </button>
        <button
          onClick={() => setActiveTab('readme')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'readme' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          README.md
        </button>
        <button
          onClick={() => copyToClipboard(getContent())}
          className="ml-auto p-2 text-slate-400 hover:text-white transition-colors"
          title="复制当前内容"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
        </button>
      </div>
      <div className="p-6 overflow-x-auto">
        <pre className="text-emerald-400 font-mono text-sm leading-relaxed">
          <code>{getContent()}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeDisplay;
