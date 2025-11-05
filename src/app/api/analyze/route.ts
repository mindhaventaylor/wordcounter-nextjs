import { NextRequest, NextResponse } from 'next/server';
import nlp from 'compromise';
import natural from 'natural';
import readingTime from 'reading-time';

export async function POST(request: NextRequest) {
  try {
    const { text, options } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Advanced NLP processing with Compromise
    const doc = nlp(text);
    
    // Basic statistics
    const sentences = doc.sentences().out('array');
    const words = doc.terms().out('array');
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim());
    
    // Advanced text analysis
    const wordCount = words.length;
    const sentenceCount = sentences.length;
    const paragraphCount = paragraphs.length;
    
    // Character counts
    const charCount = text.length;
    const charCountNoSpaces = text.replace(/\s/g, '').length;
    
    // Reading time calculation
    const readingStats = readingTime(text);
    
    // Advanced grammar analysis with Compromise
    const issues = [];
    
    // Check for common grammar issues
    const grammarChecks = [
      {
        pattern: /\b(their|there|they're)\b/gi,
        check: (match: string) => {
          if (match.toLowerCase() === 'there' && !/there is|there are|there will/i.test(text)) {
            return 'Possible usage of "there" instead of "their" or "they\'re"';
          }
          return null;
        }
      },
      {
        pattern: /\b(its|it's)\b/gi,
        check: (match: string) => {
          if (match.toLowerCase() === 'its' && /its a|its an|its not/i.test(text)) {
            return 'Possible usage of "its" instead of "it\'s"';
          }
          return null;
        }
      },
      {
        pattern: /\byour|you're\b/gi,
        check: (match: string) => {
          if (match.toLowerCase() === 'your' && /your a|your an|your not/i.test(text)) {
            return 'Possible usage of "your" instead of "you\'re"';
          }
          return null;
        }
      }
    ];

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

    // Check for missing punctuation
    const missingPeriod = /\b[A-Z][a-z]+(?!\.)\s+[A-Z][a-z]+\b/g;
    let missingPeriodMatch;
    while ((missingPeriodMatch = missingPeriod.exec(text)) !== null) {
      issues.push({
        type: 'punctuation',
        message: 'Possible missing period after sentence',
        position: missingPeriodMatch.index,
        length: missingPeriodMatch[0].length
      });
    }

    // Keyword density analysis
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
    const wordsLower = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
    
    wordsLower.forEach(word => {
      if (!stopWords.has(word) && word.length > 2) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    });

    const keywordDensity = Object.entries(wordFreq)
      .map(([word, count]) => ({
        word,
        count,
        density: ((count / wordCount) * 100).toFixed(2)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    // Sentiment analysis using Natural
    const tokenizer = new natural.WordTokenizer();
    const sentiment = natural.PolarityAnalyzer ? 
      natural.PolarityAnalyzer.analyze(text).score : 0;

    // Reading level (simplified Flesch-Kincaid)
    const avgWordsPerSentence = wordCount / sentenceCount || 0;
    const avgSyllablesPerWord = calculateAverageSyllables(words);
    const fleschReadingEase = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
    
    const gradeLevel = (0.39 * avgWordsPerSentence) + (11.8 * avgSyllablesPerWord) - 15.59;

    // Platform character limits
    const platformLimits = {
      twitter: { characters: 280, words: 50 },
      facebook: { characters: 63206, words: 1000 },
      google: { characters: 3000, words: 1000 }
    };

    const limitsExceeded = {};
    Object.entries(platformLimits).forEach(([platform, limits]) => {
      limitsExceeded[platform] = {
        characters: charCount > limits.characters,
        words: wordCount > limits.words
      };
    });

    return NextResponse.json({
      text: text,
      statistics: {
        wordCount,
        sentenceCount,
        paragraphCount,
        charCount,
        charCountNoSpaces,
        readingTime: {
          text: readingStats.text,
          time: readingStats.time,
          words: readingStats.words
        },
        averageWordsPerSentence: avgWordsPerSentence.toFixed(2),
        averageSyllablesPerWord: avgSyllablesPerWord.toFixed(2),
        fleschReadingEase: fleschReadingEase.toFixed(2),
        gradeLevel: gradeLevel.toFixed(2),
        sentiment
      },
      keywordDensity,
      grammarIssues: issues,
      platformLimits: {
        limits: platformLimits,
        exceeded: limitsExceeded
      },
      suggestions: generateSuggestions(wordCount, sentenceCount, avgWordsPerSentence, issues)
    });

  } catch (error) {
    console.error('Text analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze text' },
      { status: 500 }
    );
  }
}

function calculateAverageSyllables(words: string[]): number {
  const totalSyllables = words.reduce((total, word) => {
    return total + countSyllables(word);
  }, 0);
  return totalSyllables / words.length || 0;
}

function countSyllables(word: string): number {
  const syllables = word.toLowerCase().match(/[aeiouy]+/g);
  return syllables ? syllables.length : 1;
}

function generateSuggestions(wordCount: number, sentenceCount: number, avgWordsPerSentence: number, issues: any[]): string[] {
  const suggestions = [];

  if (wordCount < 100) {
    suggestions.push('Consider expanding your text to provide more detailed information.');
  }

  if (avgWordsPerSentence > 25) {
    suggestions.push('Try breaking long sentences into shorter ones for better readability.');
  }

  if (avgWordsPerSentence < 10) {
    suggestions.push('Consider combining some short sentences for better flow.');
  }

  if (issues.length > 5) {
    suggestions.push('Consider reviewing grammar and punctuation throughout your text.');
  }

  if (wordCount > 1000) {
    suggestions.push('Your text is quite long. Consider using headings or bullet points to improve readability.');
  }

  return suggestions;
}