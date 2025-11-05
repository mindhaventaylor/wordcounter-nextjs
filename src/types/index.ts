export interface TextAnalysis {
  statistics: {
    wordCount: number;
    sentenceCount: number;
    paragraphCount: number;
    charCount: number;
    charCountNoSpaces: number;
    readingTime: {
      text: string;
      time: number;
      words: number;
    };
    averageWordsPerSentence: string;
    averageSyllablesPerWord: string;
    fleschReadingEase: string;
    gradeLevel: string;
    sentiment: number;
  };
  keywordDensity: KeywordDensity[];
  grammarIssues: GrammarIssue[];
  platformLimits: {
    limits: PlatformLimits;
    exceeded: PlatformLimitStatus;
  };
  suggestions: string[];
}

export interface KeywordDensity {
  word: string;
  count: number;
  density: string;
}

export interface GrammarIssue {
  type: string;
  message: string;
  position: number;
  length: number;
}

export interface PlatformLimits {
  twitter: { characters: number; words: number };
  facebook: { characters: number; words: number };
  google: { characters: number; words: number };
}

export interface PlatformLimitStatus {
  twitter: { characters: boolean; words: boolean };
  facebook: { characters: boolean; words: boolean };
  google: { characters: boolean; words: boolean };
}

export interface SavedDocument {
  id: string;
  text: string;
  analysis: TextAnalysis;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: any;
}

export interface TextAnalysisRequest {
  text: string;
  options?: {
    includeGrammarCheck?: boolean;
    includeKeywordDensity?: boolean;
    includeSentimentAnalysis?: boolean;
  };
}

export interface SaveDocumentRequest {
  text: string;
  analysis: TextAnalysis;
  title?: string;
  createdAt?: string;
}

export interface LoadDocumentsRequest {
  id?: string;
  limit?: number;
  offset?: number;
}

export type TextLimitStatus = 'within' | 'warning' | 'exceeded';

export interface PlatformStatus {
  characters: TextLimitStatus;
  words: TextLimitStatus;
}