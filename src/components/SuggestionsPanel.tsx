'use client';

interface SuggestionsPanelProps {
  suggestions: string[];
}

export default function SuggestionsPanel({ suggestions }: SuggestionsPanelProps) {
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-semibold text-gray-900">Suggestions</h2>
        <p className="text-sm text-gray-500 mt-1">Recommendations to improve your writing</p>
      </div>
      
      <div className="p-4 space-y-3">
        {suggestions.map((suggestion, index) => (
          <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
            <div className="p-1 rounded-full bg-blue-600">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm text-blue-900">{suggestion}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}