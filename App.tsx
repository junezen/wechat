
import React, { useState, useCallback } from 'react';
import { WeChatAccount, Article, AggregationStatus } from './types';
import { geminiService } from './services/geminiService';
import AccountInput from './components/AccountInput';
import ArticleTable from './components/ArticleTable';

const App: React.FC = () => {
  const [accounts, setAccounts] = useState<WeChatAccount[]>([]);
  const [status, setStatus] = useState<AggregationStatus>(AggregationStatus.IDLE);
  const [articles, setArticles] = useState<Article[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const getBeijingDates = () => {
    const options: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Shanghai', month: 'short', day: 'numeric' };
    const now = new Date();
    const today = now.toLocaleDateString('zh-CN', options);
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toLocaleDateString('zh-CN', options);
    return { today, yesterday };
  };

  const { today, yesterday } = getBeijingDates();

  const handleAddAccounts = useCallback((names: string[]) => {
    const newAccounts = names.map(name => ({
      id: Math.random().toString(36).substr(2, 9),
      name
    }));
    setAccounts(prev => [...prev, ...newAccounts]);
  }, []);

  const handleRemoveAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const startAggregation = async () => {
    if (accounts.length === 0) {
      alert('请先添加至少一个公众号名称。');
      return;
    }
    
    setStatus(AggregationStatus.PROCESSING);
    setError(null);
    setArticles([]);
    setProgress(0);
    
    const BATCH_SIZE = 1; // 进一步减小批次大小以应对 API 限制
    const allResults: Article[] = [];

    try {
      for (let i = 0; i < accounts.length; i += BATCH_SIZE) {
        const batch = accounts.slice(i, i + BATCH_SIZE).map(a => a.name);
        try {
          const results = await geminiService.fetchLatestArticles(batch);
          if (results && results.length > 0) {
            allResults.push(...results);
            const sorted = [...allResults].sort((a, b) => b.publishTime.localeCompare(a.publishTime));
            setArticles(sorted); 
          }
        } catch (batchError: any) {
          console.warn(`批次 ${i} 检索失败:`, batchError);
          // 如果是严重的 Rpc 错误，可以决定是否中断或继续
          if (batchError.message?.includes("超时")) {
            setError(batchError.message);
          }
        }
        
        const nextProgress = Math.min(Math.round(((i + BATCH_SIZE) / accounts.length) * 100), 100);
        setProgress(nextProgress);
      }
      setStatus(AggregationStatus.COMPLETED);
    } catch (err) {
      console.error(err);
      setError('采集任务中断，请检查网络或分批重试。');
      setStatus(AggregationStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20 font-sans">
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <h1 className="text-xl font-black tracking-tight text-slate-800 uppercase">
              WeChat <span className="text-emerald-600">Pro Hub</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-sm font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-lg">
                周期: {yesterday} - {today}
             </div>
             <div className="text-sm font-semibold px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                监控: {accounts.length}
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">详情页深度采集</h2>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                正在通过搜索增强引擎直接获取文章页面。
              </p>
              
              <AccountInput onAdd={handleAddAccounts} />

              <div className="mt-8 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <span>待检清单</span>
                  <button onClick={() => setAccounts([])} className="text-rose-500 hover:underline transition-colors">全部移除</button>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {accounts.length === 0 ? (
                    <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-2xl text-slate-300 text-sm italic">
                      清单为空
                    </div>
                  ) : (
                    accounts.map(acc => (
                      <div key={acc.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group hover:bg-emerald-50 hover:border-emerald-100 border border-slate-100 transition-all">
                        <span className="text-sm font-semibold text-slate-700">{acc.name}</span>
                        <button onClick={() => handleRemoveAccount(acc.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-all">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" /></svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-bold">
                  ⚠️ {error}
                </div>
              )}

              <button
                onClick={startAggregation}
                disabled={status === AggregationStatus.PROCESSING || accounts.length === 0}
                className={`mt-8 w-full py-4 rounded-2xl font-bold text-white shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 ${
                  status === AggregationStatus.PROCESSING 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
                }`}
              >
                {status === AggregationStatus.PROCESSING ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在采集 {progress}%
                  </>
                ) : (
                  <>开始采集文章详情页</>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-8">
            {status === AggregationStatus.PROCESSING && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-emerald-700">正在检索目标详情页面...</span>
                  <span className="text-xs font-mono text-emerald-600 font-bold">{progress}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {articles.length > 0 ? (
              <ArticleTable articles={articles} />
            ) : status === AggregationStatus.COMPLETED ? (
              <div className="h-[400px] bg-white rounded-3xl border border-slate-200 flex flex-col items-center justify-center text-slate-400 p-12 text-center shadow-sm">
                <div className="bg-slate-50 p-6 rounded-full mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">未发现详情页更新</h3>
                <p className="max-w-xs text-sm leading-relaxed mb-4">
                   未在搜索引擎快照中定位到具体文章的详情 URL。
                </p>
              </div>
            ) : (
              <div className="h-[500px] bg-white rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-12 text-center">
                <div className="bg-slate-50 p-6 rounded-full mb-6 text-slate-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">详情页聚合模式</h3>
                <p className="max-w-xs text-sm leading-relaxed">
                  系统将排除所有搜索结果中间页，仅显示直接指向内容的 URL。
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-20 py-8 text-center text-slate-400 text-xs tracking-widest uppercase">
        Detail-Oriented Aggregation &bull; Flash Mode
      </footer>
    </div>
  );
};

export default App;
