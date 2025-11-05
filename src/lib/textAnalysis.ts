import nlp from 'compromise';
import { KeywordDensity, GrammarIssue, TextLimitStatus } from '@/types';

export class TextAnalysisUtils {
  static extractWords(text: string): string[] {
    return text.toLowerCase().match(/\b[a-z]+\b/g) || [];
  }

  static extractSentences(text: string): string[] {
    return text.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
  }

  static extractParagraphs(text: string): string[] {
    return text.split(/\n\s*\n/).filter(paragraph => paragraph.trim().length > 0);
  }

  static calculateKeywordDensity(text: string, limit: number = 20): KeywordDensity[] {
    const stopWords = new Set([
      'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have',
      'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you',
      'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they',
      'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would',
      'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about',
      'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can',
      'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people',
      'into', 'year', 'your', 'good', 'some', 'could', 'them',
      'see', 'other', 'than', 'then', 'now', 'look', 'only',
      'come', 'its', 'over', 'think', 'also', 'back', 'after',
      'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
      'even', 'new', 'want', 'because', 'any', 'these', 'give',
      'day', 'most', 'us'
    ]);

    const wordFreq: { [key: string]: number } = {};
    const words = this.extractWords(text);
    
    words.forEach(word => {
      if (!stopWords.has(word) && word.length > 2) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    });

    const totalWords = words.length;

    return Object.entries(wordFreq)
      .map(([word, count]) => ({
        word,
        count,
        density: ((count / totalWords) * 100).toFixed(2)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  static checkGrammarIssues(text: string): GrammarIssue[] {
    const issues: GrammarIssue[] = [];

    // Check for repeated words
    const repeatedWords = /\b(\w+)\s+\1\b/gi;
    let repeatMatch;
    while ((repeatMatch = repeatedWords.exec(text)) !== null) {
      issues.push({
        type: 'repetition',
        message: `Repeated word: "${repeatMatch[1]}"`,
        position: repeatMatch.index,
        length: repeatMatch[0].length
      });
    }

    // Check for missing spaces after punctuation
    const missingSpace = /([.!?])([A-Za-z])/g;
    let missingSpaceMatch;
    while ((missingSpaceMatch = missingSpace.exec(text)) !== null) {
      issues.push({
        type: 'spacing',
        message: 'Missing space after punctuation',
        position: missingSpaceMatch.index,
        length: 2
      });
    }

    // Check for double spaces
    const doubleSpace = / {2,}/g;
    let doubleSpaceMatch;
    while ((doubleSpaceMatch = doubleSpace.exec(text)) !== null) {
      issues.push({
        type: 'spacing',
        message: 'Multiple consecutive spaces',
        position: doubleSpaceMatch.index,
        length: doubleSpaceMatch[0].length
      });
    }

    // Check for capitalization issues at sentence start
    const sentences = this.extractSentences(text);
    sentences.forEach((sentence, index) => {
      const trimmed = sentence.trim();
      if (trimmed.length > 0) {
        const firstChar = trimmed.charAt(0);
        if (!firstChar.match(/[A-Z]/)) {
          // Find position of this sentence in the original text
          const sentenceStartIndex = text.indexOf(sentence);
          if (sentenceStartIndex !== -1) {
            issues.push({
              type: 'capitalization',
              message: 'Sentence may start with lowercase letter',
              position: sentenceStartIndex,
              length: sentence.length
            });
          }
        }
      }
    });

    return issues;
  }

  static getTextLimitStatus(count: number, limit: number): TextLimitStatus {
    const percentage = (count / limit) * 100;
    
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 80) return 'warning';
    return 'within';
  }

  static formatReadingTime(timeInMinutes: number): string {
    if (timeInMinutes < 1) {
      return `${Math.ceil(timeInMinutes * 60)} sec read`;
    } else if (timeInMinutes < 60) {
      return `${Math.ceil(timeInMinutes)} min read`;
    } else {
      const hours = Math.floor(timeInMinutes / 60);
      const minutes = Math.ceil(timeInMinutes % 60);
      return `${hours}h ${minutes}m read`;
    }
  }

  static getReadingLevelLabel(gradeLevel: number): string {
    if (gradeLevel < 1) return 'Kindergarten';
    if (gradeLevel < 6) return 'Elementary';
    if (gradeLevel < 9) return 'Middle School';
    if (gradeLevel < 13) return 'High School';
    if (gradeLevel < 17) return 'College';
    return 'Graduate Level';
  }

  static getSentimentLabel(score: number): string {
    if (score > 0.1) return 'Positive';
    if (score < -0.1) return 'Negative';
    return 'Neutral';
  }

  static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  static highlightGrammarIssues(text: string, issues: GrammarIssue[]): { 
    text: string; 
    highlightedText: string; 
    errorCount: number;
  } {
    let highlightedText = text;
    let errorCount = issues.length;

    // Sort issues by position in reverse order to avoid index shifting
    const sortedIssues = [...issues].sort((a, b) => b.position - a.position);

    sortedIssues.forEach(issue => {
      const beforeText = highlightedText.substring(0, issue.position);
      const errorText = highlightedText.substring(issue.position, issue.position + issue.length);
      const afterText = highlightedText.substring(issue.position + issue.length);
      
      highlightedText = `${beforeText}<span class="bg-red-200 text-red-800 px-1 rounded">${errorText}</span>${afterText}`;
    });

    return { text, highlightedText, errorCount };
  }
}

export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const formatNumber = (num: number, decimals: number = 0): string => {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};