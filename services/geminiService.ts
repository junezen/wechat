
import { GoogleGenAI, Type } from "@google/genai";
import { Article } from "../types";

export class GeminiService {
  constructor() {}

  async fetchLatestArticles(accountNames: string[]): Promise<Article[]> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const options: Intl.DateTimeFormatOptions = {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    };
    
    const now = new Date();
    const today = now.toLocaleDateString('zh-CN', options).replace(/\//g, '-');
    
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toLocaleDateString('zh-CN', options).replace(/\//g, '-');

    // 提示词保持严谨，要求具体页面 URL
    const prompt = `
      [核心任务] 检索并提取以下公众号在 ${yesterday} 或 ${today} 发布的最新文章：${accountNames.join(', ')}。
      
      [URL 格式准则 - 极度重要]
      1. 返回的 URL 必须是直接的文章内容详情页，绝对不能是搜索列表页或公众号主页。
      2. 示例格式：https://mp.weixin.qq.com/s/xxxxxx 或 https://domain.com/article/12/5837.html
      3. 严禁返回搜狗搜索页(weixin.sogou.com)或百度搜索结果链接。
      
      [检索步骤]
      - 使用 Google Search 查找每个公众号在 ${today} 的最新推文。
      - 识别具体文章标题并提取其最终跳转后的页面地址。
      
      输出为 JSON 数组。
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview", // 切换到 Flash 模型，速度更快且在浏览器代理环境下更稳定
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          // 移除过高的 thinkingBudget 以避免 Rpc 500 超时错误
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                accountName: { type: Type.STRING },
                title: { type: Type.STRING },
                publishTime: { type: Type.STRING },
                url: { type: Type.STRING },
              },
              propertyOrdering: ["accountName", "title", "publishTime", "url"],
              required: ["accountName", "title", "publishTime", "url"],
            },
          },
        },
      });

      let text = response.text || "[]";
      if (text.includes("```")) {
        const matches = text.match(/```(?:json)?([\s\S]*?)```/);
        if (matches && matches[1]) text = matches[1].trim();
      }

      const results: Article[] = JSON.parse(text);
      
      const allowedDates = [today, yesterday];
      return results.filter(item => {
        if (!item || !item.url || !item.title) return false;
        
        const urlStr = item.url.toLowerCase();
        // 排除非详情页
        const isInvalid = urlStr.includes('search?') || urlStr.includes('query=') || urlStr.includes('profile_ext') || urlStr.includes('weixin.sogou.com/weixin');
        const hasArticleMarker = urlStr.includes('.html') || urlStr.includes('/s/') || urlStr.includes('article') || urlStr.includes('/p/');

        const cleanDate = item.publishTime.trim();
        const isCorrectDate = allowedDates.some(d => cleanDate.includes(d) || d.includes(cleanDate));
        
        return !isInvalid && hasArticleMarker && isCorrectDate;
      });
    } catch (e: any) {
      console.error("采集异常:", e);
      // 如果报错包含 Rpc 或 500，抛出更友好的信息
      if (e.message?.includes('500') || e.message?.includes('Rpc')) {
        throw new Error("模型响应超时或服务波动，请尝试减少单次查询的公众号数量。");
      }
      return [];
    }
  }
}

export const geminiService = new GeminiService();
