'use client';

import { KeywordDensity } from '@/types';
import { TextAnalysisUtils } from '@/lib/textAnalysis';

interface KeywordPanelProps {
  keywordDensity: KeywordDensity[];
}

export default function KeywordPanel({ keywordDensity }: KeywordPanelProps) {
  if (keywordDensity.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b px-4 py-3">
          <h2 className="text-lg font-semibold text-gray-900">Keyword Density</h2>
          <p className="text-sm text-gray-500 mt-1">Most frequent words (excluding common words)</p>
        </div>
        <div className="p-4 text-center text-gray-500">
          No keywords found. Start typing to analyze your text.
        </div>
      </div>
    );
  }

  // Get the maximum count for bar scaling
  const maxCount = Math.max(...keywordDensity.map(k => k.count));

  // Group keywords by density ranges
  const highDensity = keywordDensity.filter(k => parseFloat(k.density) >= 2.0);
  const mediumDensity = keywordDensity.filter(k => parseFloat(k.density) >= 1.0 && parseFloat(k.density) < 2.0);
  const lowDensity = keywordDensity.filter(k => parseFloat(k.density) < 1.0);

  const getDensityColor = (density: number) => {
    if (density >= 2.0) return 'bg-red-500';
    if (density >= 1.0) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const getDensityLabel = (density: number) => {
    if (density >= 2.0) return 'High';
    if (density >= 1.0) return 'Medium';
    return 'Low';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-semibold text-gray-900">Keyword Density</h2>
        <p className="text-sm text-gray-500 mt-1">
          Most frequent words (excluding common words)
        </p>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Density Summary */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-red-50 rounded-lg p-3">
            <div className="text-lg font-semibold text-red-600">{highDensity.length}</div>
            <div className="text-xs text-red-700">High Density</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="text-lg font-semibold text-yellow-600">{mediumDensity.length}</div>
            <div className="text-xs text-yellow-700">Medium Density</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-lg font-semibold text-blue-600">{lowDensity.length}</div>
            <div className="text-xs text-blue-700">Low Density</div>
          </div>
        </div>

        {/* Keywords List */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {keywordDensity.map((keyword, index) => {
            const density = parseFloat(keyword.density);
            const percentage = (keyword.count / maxCount) * 100;

            return (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                  <span className="text-sm font-medium text-gray-900 min-w-0 flex-1">
                    {keyword.word}
                  </span>
                  <div className={`px-2 py-1 text-xs font-medium rounded-full text-white ${getDensityColor(density)}`}>
                    {getDensityLabel(density)}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 ml-4">
                  <div className="text-sm text-gray-500">
                    {keyword.count} ×
                  </div>
                  <div className="text-sm font-semibold text-gray-900 min-w-0">
                    {keyword.density}%
                  </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${getDensityColor(density)}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tips */}
        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <div className="flex items-start space-x-2">
            <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm">
              <div className="font-medium text-blue-900 mb-1">Keyword Optimization Tips</div>
              <ul className="text-blue-700 space-y-1 text-xs">
                <li>• High density (2%+) may indicate keyword stuffing</li>
                <li>• Aim for 1-2% density for optimal SEO</li>
                <li>• Focus on natural keyword integration</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}