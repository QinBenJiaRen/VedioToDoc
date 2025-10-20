import type { AIModelConfig, TranslationRequest, ProcessedDocument, DocumentSegment } from '../types';

export class AIService {
  private config: AIModelConfig;

  constructor(config: AIModelConfig) {
    this.config = config;
  }

  // 处理视频的主流程
  async processVideo(request: TranslationRequest): Promise<ProcessedDocument> {
    try {
      // 步骤1: 提取音频并转录
      const transcript = await this.extractAndTranscribe(request.videoUrl);
      
      // 步骤2: 翻译内容
      const translatedContent = await this.translateContent(
        transcript, 
        request.sourceLanguage || 'auto', 
        request.targetLanguage
      );
      
      // 步骤3: 结构化处理
      const structuredContent = await this.structureContent(translatedContent);
      
      // 步骤4: 内容增强
      const enhancedContent = await this.enhanceContent(structuredContent);
      
      // 步骤5: 生成时间戳映射
      const segments = await this.generateTimestampMapping(enhancedContent, transcript);
      
      // 步骤6: 生成总结和关键点
      const summary = await this.generateSummary(enhancedContent);
      const keyPoints = await this.extractKeyPoints(enhancedContent);

      return {
        id: 'doc_' + Date.now(),
        videoUrl: request.videoUrl,
        title: this.extractVideoTitle(request.videoUrl),
        language: request.targetLanguage,
        segments,
        summary,
        keyPoints,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    } catch (error: any) {
      console.error('Error processing video:', error);
      throw new Error(`视频处理失败: ${error?.message || '未知错误'}`);
    }
  }

  // 提取音频并转录
  private async extractAndTranscribe(videoUrl: string): Promise<any> {
    // 这里需要调用音频提取和转录服务
    // 可以使用Whisper API或其他语音识别服务
    const prompt = `
    请帮我提取并转录视频的音频内容。视频URL: ${videoUrl}
    
    需要返回以下格式的数据:
    {
      "segments": [
        {
          "start": 0.0,
          "end": 5.2,
          "text": "转录的文本内容"
        }
      ],
      "language": "检测到的语言代码",
      "duration": "视频总时长秒数"
    }
    `;

    return await this.callAI(prompt);
  }

  // 翻译内容
  private async translateContent(transcript: any, sourceLanguage: string, targetLanguage: string): Promise<string> {
    if (sourceLanguage === targetLanguage) {
      return transcript.segments.map((seg: any) => seg.text).join(' ');
    }

    const sourceText = transcript.segments.map((seg: any) => seg.text).join('\n');
    
    const prompt = `
    请将以下${this.getLanguageName(sourceLanguage)}文本翻译成${this.getLanguageName(targetLanguage)}:

    原文:
    ${sourceText}

    要求:
    1. 保持原文的语义和语调
    2. 确保翻译自然流畅
    3. 保留专业术语的准确性
    4. 按段落分行输出翻译结果
    `;

    return await this.callAI(prompt);
  }

  // 结构化处理
  private async structureContent(content: string): Promise<string> {
    const prompt = `
    请对以下文本进行结构化处理，按照逻辑分段和章节：

    原文:
    ${content}

    要求:
    1. 识别主要话题和子话题
    2. 按逻辑关系分段
    3. 为每个段落添加小标题
    4. 保持内容的完整性和连贯性
    5. 使用Markdown格式输出

    输出格式:
    # 主标题
    ## 章节标题
    ### 小节标题
    段落内容...
    `;

    return await this.callAI(prompt);
  }

  // 内容增强
  private async enhanceContent(structuredContent: string): Promise<string> {
    const prompt = `
    请对以下结构化内容进行增强处理：

    原文:
    ${structuredContent}

    要求:
    1. 识别并标记关键信息点
    2. 添加内容总结
    3. 提取重要概念和术语
    4. 增加逻辑连接词和过渡句
    5. 保持原有结构的同时提升可读性

    在关键信息前添加标记：**[关键]**
    在重要概念前添加标记：**[概念]**
    `;

    return await this.callAI(prompt);
  }

  // 生成时间戳映射
  private async generateTimestampMapping(enhancedContent: string, transcript: any): Promise<DocumentSegment[]> {
    const prompt = `
    请将增强后的文档内容与原始转录时间戳进行映射：

    增强内容:
    ${enhancedContent}

    原始转录片段:
    ${JSON.stringify(transcript.segments, null, 2)}

    要求:
    1. 将文档的每个段落映射到对应的时间戳
    2. 标识关键信息点
    3. 为每个段落生成唯一ID
    4. 计算段落持续时间

    返回JSON格式:
    [
      {
        "id": "segment_1",
        "content": "段落内容",
        "timestamp": 开始时间秒数,
        "duration": 持续时间秒数,
        "chapter": "所属章节",
        "isKeyPoint": true/false,
        "summary": "段落摘要"
      }
    ]
    `;

    const result = await this.callAI(prompt);
    return JSON.parse(result);
  }

  // 生成总结
  private async generateSummary(content: string): Promise<string> {
    const prompt = `
    请为以下内容生成一个简洁的总结：

    ${content}

    要求:
    1. 总结不超过200字
    2. 包含主要观点和结论
    3. 保持客观中立的语调
    4. 突出核心价值和意义
    `;

    return await this.callAI(prompt);
  }

  // 提取关键点
  private async extractKeyPoints(content: string): Promise<string[]> {
    const prompt = `
    请从以下内容中提取5-10个关键点：

    ${content}

    要求:
    1. 每个关键点不超过30字
    2. 涵盖主要概念和重要信息
    3. 按重要性排序
    4. 使用简洁明了的语言

    返回JSON数组格式:
    ["关键点1", "关键点2", ...]
    `;

    const result = await this.callAI(prompt);
    return JSON.parse(result);
  }

  // 调用AI服务
  private async callAI(prompt: string): Promise<any> {
    try {
      const endpoint = this.getAPIEndpoint();
      const headers = this.getAPIHeaders();
      const body = this.buildRequestBody(prompt);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.extractResponseContent(data);
    } catch (error) {
      console.error('AI API调用错误:', error);
      throw error;
    }
  }

  // 获取API端点
  private getAPIEndpoint(): string {
    switch (this.config.provider) {
      case 'openai':
        return 'https://api.openai.com/v1/chat/completions';
      case 'anthropic':
        return 'https://api.anthropic.com/v1/messages';
      case 'google':
        return 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
      case 'custom':
        return this.config.endpoint || '';
      default:
        throw new Error(`不支持的AI服务提供商: ${this.config.provider}`);
    }
  }

  // 获取API请求头
  private getAPIHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    switch (this.config.provider) {
      case 'openai':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        break;
      case 'anthropic':
        headers['x-api-key'] = this.config.apiKey;
        headers['anthropic-version'] = '2023-06-01';
        break;
      case 'google':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        break;
      case 'custom':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        break;
    }

    return headers;
  }

  // 构建请求体
  private buildRequestBody(prompt: string): any {
    switch (this.config.provider) {
      case 'openai':
        return {
          model: this.config.model,
          messages: [
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 4000
        };
      case 'anthropic':
        return {
          model: this.config.model,
          max_tokens: 4000,
          messages: [
            { role: 'user', content: prompt }
          ]
        };
      case 'google':
        return {
          contents: [
            { parts: [{ text: prompt }] }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4000
          }
        };
      case 'custom':
        return {
          model: this.config.model,
          messages: [
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 4000
        };
      default:
        throw new Error(`不支持的AI服务提供商: ${this.config.provider}`);
    }
  }

  // 提取响应内容
  private extractResponseContent(data: any): string {
    switch (this.config.provider) {
      case 'openai':
        return data.choices[0].message.content;
      case 'anthropic':
        return data.content[0].text;
      case 'google':
        return data.candidates[0].content.parts[0].text;
      case 'custom':
        return data.choices?.[0]?.message?.content || data.content || data.text;
      default:
        throw new Error(`不支持的AI服务提供商: ${this.config.provider}`);
    }
  }

  // 获取语言名称
  private getLanguageName(code: string): string {
    const languages: Record<string, string> = {
      'en': '英语',
      'zh': '中文',
      'ja': '日语',
      'ko': '韩语',
      'es': '西班牙语',
      'fr': '法语',
      'de': '德语',
      'ru': '俄语',
      'ar': '阿拉伯语',
      'pt': '葡萄牙语',
      'auto': '自动检测'
    };
    return languages[code] || code;
  }

  // 提取视频标题
  private extractVideoTitle(url: string): string {
    // 从URL中提取或生成标题
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return 'YouTube视频';
    } else if (url.includes('bilibili.com')) {
      return 'Bilibili视频';
    } else if (url.includes('vimeo.com')) {
      return 'Vimeo视频';
    }
    return '视频内容';
  }
}

// 时间戳跳转功能
export class TimestampNavigator {
  // 跳转到指定时间
  static async seekToTime(timestamp: number): Promise<void> {
    try {
      // 获取当前活动标签页
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tabs.length === 0) return;

        // 向content script发送跳转消息
        await chrome.tabs.sendMessage(tabs[0].id!, {
          type: 'SEEK_TO_TIME',
          timestamp: timestamp
        });
      }
    } catch (error) {
      console.error('Error seeking to timestamp:', error);
    }
  }

  // 格式化时间显示
  static formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const pad = (num: number) => num.toString().length < 2 ? '0' + num : num.toString();

    if (hours > 0) {
      return `${hours}:${pad(minutes)}:${pad(secs)}`;
    } else {
      return `${minutes}:${pad(secs)}`;
    }
  }
}