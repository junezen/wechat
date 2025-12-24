
import React, { useState } from 'react';
import { Article } from '../types';

interface Props {
  articles: Article[];
}

const ArticleTable: React.FC<Props> = ({ articles }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const getUrlType = (url: string) => {
    if (url.includes('mp.weixin.qq.com')) return { label: '微信原件', color: 'bg-emerald-100 text-emerald-700' };
    if (url.endsWith('.html')) return { label: '具体网页', color: 'bg-blue-100 text-blue-700' };
    return { label: '三方存档', color: 'bg-amber-100 text-amber-700' };
  };

  const handleCopy = (url: string, index: number) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    });
  };

  const exportToCSV = () => {
    const headers = "公众号,标题,时间,详情页URL\n";
    const rows = articles.map(a => `"${a.accountName}","${a.title}","${a.publishTime}","${a.url}"`).join("\n");
    const blob = new Blob(["\uFEFF" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `wechat_detail_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
            文章详情列表
            <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">{articles.length}</span>
          </h3>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">已过滤搜索结果页，仅保留详情页面</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="px-5 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-black transition-all shadow-lg active:scale-95"
        >
          导出详情报表
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter">发布主体</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter">文章标题 / 页面类型</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter">发布日期</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter text-right">正文链接</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {articles.map((article, idx) => {
              const type = getUrlType(article.url);
              return (
                <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-xs font-black text-slate-600 truncate block w-24">{article.accountName}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-900 font-bold line-clamp-1 mb-1">
                      {article.title}
                    </div>
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${type.color}`}>
                      {type.label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-slate-400 font-mono font-bold">{article.publishTime}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <a 
                        href={article.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-black rounded-lg hover:bg-emerald-700 transition-all shadow-md active:translate-y-0.5"
                      >
                        打开页面
                      </a>
                      <button 
                        onClick={() => handleCopy(article.url, idx)}
                        className={`px-3 py-2 rounded-lg text-[10px] font-black transition-all ${
                          copiedIndex === idx 
                            ? 'bg-slate-800 text-white' 
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {copiedIndex === idx ? '已复制' : '复制URL'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <div className="flex items-center justify-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
           <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> 官方直达</span>
           <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> 存档详情页</span>
           <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div> 聚合正文</span>
        </div>
      </div>
    </div>
  );
};

export default ArticleTable;
