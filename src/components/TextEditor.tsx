'use client';

import { useState, useRef, useEffect } from 'react';
import { GrammarIssue, TextLimitStatus } from '@/types';
import { TextAnalysisUtils } from '@/lib/textAnalysis';

interface TextEditorProps {
  text: string;
  onChange: (text: string) => void;
  grammarIssues: GrammarIssue[];
  isAnalyzing: boolean;
}

export default function TextEditor({ text, onChange, grammarIssues, isAnalyzing }: TextEditorProps) {
  const [localText, setLocalText] = useState(text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Update local text when prop changes
  useEffect(() => {
    setLocalText(text);
  }, [text]);

  // Handle text changes
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    
    // Enforce character limit
    if (newText.length <= 50000) {
      setLocalText(newText);
      onChange(newText);
    }
  };

  // Get grammar highlighting
  const getHighlightedText = () => {
    if (!localText.trim() || grammarIssues.length === 0) {
      return localText;
    }

    const { highlightedText } = TextAnalysisUtils.highlightGrammarIssues(localText, grammarIssues);
    return highlightedText;
  };

  // Character count status
  const getCharCountStatus = (): TextLimitStatus => {
    const percentage = (localText.length / 50000) * 100;
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 80) return 'warning';
    return 'within';
  };

  const charStatus = getCharCountStatus();

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Text Editor</h2>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className={`font-medium ${
              charStatus === 'exceeded' ? 'text-red-600' :
              charStatus === 'warning' ? 'text-yellow-600' : 'text-gray-500'
            }`}>
              {localText.length.toLocaleString()} / 50,000
            </span>
            {isAnalyzing && (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
                Analyzing...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Text Area */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={localText}
          onChange={handleTextChange}
          placeholder="Start typing or paste your text here..."
          className={`w-full h-96 p-4 resize-none border-0 outline-none text-gray-900 placeholder-gray-500 ${
            charStatus === 'exceeded' ? 'bg-red-50' : 'bg-white'
          }`}
          disabled={isAnalyzing}
        />

        {/* Character limit warning overlay */}
        {charStatus === 'exceeded' && (
          <div className="absolute inset-0 bg-red-900 bg-opacity-10 flex items-center justify-center pointer-events-none">
            <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg border border-red-200">
              Character limit reached (50,000)
            </div>
          </div>
        )}

        {/* Grammar issues indicator */}
        {grammarIssues.length > 0 && (
          <div className="absolute top-4 right-4">
            <div className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
              {grammarIssues.length} issue{grammarIssues.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t px-4 py-3 bg-gray-50">
        <div className="flex justify-between items-center text-sm">
          <div className="text-gray-500">
            {localText.trim() ? `${localText.split(/\s+/).filter(word => word.length > 0).length} words` : '0 words'}
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Reading time */}
            {localText.trim() && (
              <div className="text-gray-500">
                {TextAnalysisUtils.formatReadingTime(localText.split(/\s+/).length / 200)}
              </div>
            )}
            
            {/* Grammar issues summary */}
            {grammarIssues.length > 0 && (
              <button className="text-red-600 hover:text-red-700 font-medium">
                {grammarIssues.length} grammar issue{grammarIssues.length !== 1 ? 's' : ''} found
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}