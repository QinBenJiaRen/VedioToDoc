export interface VideoInfo {
  url: string;
  title: string;
  duration?: number;
  platform: 'youtube' | 'bilibili' | 'vimeo' | 'other';
}

export interface TranslationRequest {
  videoUrl: string;
  targetLanguage: string;
  sourceLanguage?: string;
}

export interface ProcessingStep {
  id: number;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
}

export interface DocumentSegment {
  id: string;
  content: string;
  timestamp: number;
  duration: number;
  chapter?: string;
  isKeyPoint: boolean;
  summary?: string;
}

export interface ProcessedDocument {
  id: string;
  videoUrl: string;
  title: string;
  language: string;
  segments: DocumentSegment[];
  summary: string;
  keyPoints: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AIModelConfig {
  provider: 'openai' | 'anthropic' | 'google' | 'custom';
  apiKey: string;
  model: string;
  endpoint?: string;
}

export interface ExtensionMessage {
  type: 'VIDEO_DETECTED' | 'PROCESS_VIDEO' | 'UPDATE_PROGRESS' | 'PROCESSING_COMPLETE' | 'ERROR' | 'GET_VIDEO_INFO';
  data?: any;
}

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
}