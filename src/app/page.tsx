'use client';

import { useState, useEffect, useRef } from 'react';
import { TextAnalysis, SaveDocumentRequest } from '@/types';
import { TextAnalysisUtils, debounce } from '@/lib/textAnalysis';
import TextEditor from '@/components/TextEditor';
import StatsPanel from '@/components/StatsPanel';
import KeywordPanel from '@/components/KeywordPanel';
import GrammarPanel from '@/components/GrammarPanel';
import PlatformLimits from '@/components/PlatformLimits';
import SavePanel from '@/components/SavePanel';
import SuggestionsPanel from '@/components/SuggestionsPanel';

export default function Home() {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<TextAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysisTime, setLastAnalysisTime] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Debounced analysis function
  const debouncedAnalyze = useRef(
    debounce(async (textToAnalyze: string) => {
      if (!textToAnalyze.trim()) {
        setAnalysis(null);
        return;
      }

      setIsAnalyzing(true);
      setError(null);

      try {
        // Cancel previous request if still pending
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();

        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: textToAnalyze,
            options: {
              includeGrammarCheck: true,
              includeKeywordDensity: true,
              includeSentimentAnalysis: true
            }
          }),
          signal: abortControllerRef.current.signal
        });

        if (!response.ok) {
          throw new Error(`Analysis failed: ${response.statusText}`);
        }

        const result = await response.json();
        setAnalysis(result);
        setLastAnalysisTime(new Date());
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to analyze text');
          console.error('Text analysis error:', err);
        }
      } finally {
        setIsAnalyzing(false);
      }
    }, 500)
  );

  // Auto-save functionality
  const debouncedSave = useRef(
    debounce(async (textToSave: string, analysisData: TextAnalysis | null) => {
      if (!textToSave.trim() || !analysisData) return;

      try {
        const saveData: SaveDocumentRequest = {
          text: textToSave,
          analysis: analysisData,
          title: `Document ${new Date().toLocaleDateString()}`
        };

        localStorage.setItem('wordcounter_autosave', JSON.stringify({
          text: textToSave,
          analysis: analysisData,
          timestamp: Date.now()
        }));
      } catch (err) {
        console.error('Auto-save error:', err);
      }
    }, 2000)
  );

  // Handle text changes
  const handleTextChange = (newText: string) => {
    setText(newText);
    
    // Trigger analysis for non-empty text
    if (newText.trim()) {
      debouncedAnalyze.current(newText);
    } else {
      setAnalysis(null);
      setError(null);
    }
  };

  // Analyze text manually
  const handleManualAnalyze = () => {
    if (text.trim()) {
      debouncedAnalyze.current(text);
    }
  };

  // Load auto-saved content on component mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('wordcounter_autosave');
      if (saved) {
        const { text: savedText, analysis: savedAnalysis, timestamp } = JSON.parse(saved);
        
        // Only load if saved within the last 24 hours
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
          setText(savedText);
          setAnalysis(savedAnalysis);
        }
      }
    } catch (err) {
      console.error('Error loading auto-save:', err);
    }
  }, []);

  // Auto-save when text or analysis changes
  useEffect(() => {
    if (text.trim() && analysis) {
      debouncedSave.current(text, analysis);
    }
  }, [text, analysis]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Word Counter Pro
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              {isAnalyzing && (
                <div className="flex items-center text-sm text-gray-500">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  Analyzing...
                </div>
              )}
              {lastAnalysisTime && (
                <div className="text-sm text-gray-500">
                  Last analyzed: {lastAnalysisTime.toLocaleTimeString()}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Text Editor */}
          <div className="lg:col-span-2">
            <TextEditor
              text={text}
              onChange={handleTextChange}
              grammarIssues={analysis?.grammarIssues || []}
              isAnalyzing={isAnalyzing}
            />
            
            {/* Manual Analysis Button */}
            <div className="mt-4 flex justify-between items-center">
              <button
                onClick={handleManualAnalyze}
                disabled={!text.trim() || isAnalyzing}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Text'}
              </button>
              
              <div className="text-sm text-gray-500">
                {text.length} / 50,000 characters
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Platform Limits */}
            {analysis && (
              <PlatformLimits
                wordCount={analysis.statistics.wordCount}
                charCount={analysis.statistics.charCount}
                platformLimits={analysis.platformLimits}
              />
            )}

            {/* Statistics Panel */}
            {analysis && (
              <StatsPanel
                statistics={analysis.statistics}
              />
            )}

            {/* Suggestions Panel */}
            {analysis && analysis.suggestions.length > 0 && (
              <SuggestionsPanel
                suggestions={analysis.suggestions}
              />
            )}
          </div>
        </div>

        {/* Bottom Panel */}
        {analysis && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Keyword Density */}
            <KeywordPanel
              keywordDensity={analysis.keywordDensity}
            />

            {/* Grammar Issues */}
            <GrammarPanel
              grammarIssues={analysis.grammarIssues}
              text={text}
            />
          </div>
        )}

        {/* Save Panel */}
        {analysis && (
          <div className="mt-8">
            <SavePanel
              text={text}
              analysis={analysis}
            />
          </div>
        )}
      </div>
    </div>
  );
}