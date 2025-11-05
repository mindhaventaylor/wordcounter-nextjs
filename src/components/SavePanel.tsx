'use client';

import { useState } from 'react';
import { TextAnalysis, SaveDocumentRequest } from '@/types';

interface SavePanelProps {
  text: string;
  analysis: TextAnalysis;
}

export default function SavePanel({ text, analysis }: SavePanelProps) {
  const [title, setTitle] = useState(`Document ${new Date().toLocaleDateString()}`);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('idle');

    try {
      const saveData: SaveDocumentRequest = {
        text,
        analysis,
        title,
        createdAt: new Date().toISOString()
      };

      const response = await fetch('/api/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(saveData),
      });

      if (!response.ok) {
        throw new Error('Failed to save document');
      }

      // Save to localStorage as backup
      const documents = JSON.parse(localStorage.getItem('wordcounter_documents') || '[]');
      const newDocument = {
        id: Date.now().toString(),
        title,
        text,
        analysis,
        createdAt: new Date().toISOString()
      };
      documents.push(newDocument);
      localStorage.setItem('wordcounter_documents', JSON.stringify(documents));

      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error('Save error:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    const data = {
      title,
      text,
      analysis,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-semibold text-gray-900">Save & Export</h2>
        <p className="text-sm text-gray-500 mt-1">Save your document or export analysis results</p>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Title Input */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Document Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter document title"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={handleSave}
            disabled={isSaving || !text.trim()}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </div>
            ) : (
              'Save Document'
            )}
          </button>
          
          <button
            onClick={handleDownload}
            disabled={!text.trim()}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            Export JSON
          </button>
        </div>

        {/* Save Status */}
        {saveStatus === 'success' && (
          <div className="flex items-center space-x-2 text-green-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm">Document saved successfully!</span>
          </div>
        )}

        {saveStatus === 'error' && (
          <div className="flex items-center space-x-2 text-red-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm">Failed to save document. Please try again.</span>
          </div>
        )}

        {/* Document Stats */}
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-600 space-y-1">
            <div>Words: {analysis.statistics.wordCount.toLocaleString()}</div>
            <div>Characters: {analysis.statistics.charCount.toLocaleString()}</div>
            <div>Reading Time: {analysis.statistics.readingTime.text}</div>
          </div>
        </div>
      </div>
    </div>
  );
}