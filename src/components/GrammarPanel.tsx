'use client';

import { GrammarIssue } from '@/types';
import { TextAnalysisUtils } from '@/lib/textAnalysis';

interface GrammarPanelProps {
  grammarIssues: GrammarIssue[];
  text: string;
}

export default function GrammarPanel({ grammarIssues, text }: GrammarPanelProps) {
  if (grammarIssues.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b px-4 py-3">
          <h2 className="text-lg font-semibold text-gray-900">Grammar Check</h2>
          <p className="text-sm text-gray-500 mt-1">Grammar and style suggestions</p>
        </div>
        <div className="p-4 text-center text-green-600">
          <svg className="w-12 h-12 mx-auto mb-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>No grammar issues found!</p>
          <p className="text-sm text-gray-500 mt-1">Your text looks great.</p>
        </div>
      </div>
    );
  }

  const { highlightedText, errorCount } = TextAnalysisUtils.highlightGrammarIssues(text, grammarIssues);

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'repetition':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      case 'spacing':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
        );
      case 'capitalization':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
    }
  };

  const getIssueColor = (type: string) => {
    switch (type) {
      case 'repetition':
        return 'text-red-600 bg-red-100';
      case 'spacing':
        return 'text-yellow-600 bg-yellow-100';
      case 'capitalization':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-semibold text-gray-900">Grammar Check</h2>
        <p className="text-sm text-gray-500 mt-1">
          {errorCount} grammar issue{errorCount !== 1 ? 's' : ''} found
        </p>
      </div>
      
      <div className="p-4 space-y-4 max-h-64 overflow-y-auto">
        {grammarIssues.map((issue, index) => (
          <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className={`p-1 rounded-full ${getIssueColor(issue.type)}`}>
              {getIssueIcon(issue.type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{issue.message}</p>
              <p className="text-xs text-gray-500 mt-1">
                Position: {issue.position + 1}
              </p>
            </div>
          </div>
        ))}

        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <div className="flex items-start space-x-2">
            <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm">
              <div className="font-medium text-blue-900 mb-1">Grammar Tips</div>
              <ul className="text-blue-700 space-y-1 text-xs">
                <li>• Review repeated words and spacing issues</li>
                <li>• Check capitalization at sentence beginnings</li>
                <li>• Ensure proper punctuation usage</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}