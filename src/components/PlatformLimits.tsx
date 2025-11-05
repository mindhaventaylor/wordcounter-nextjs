'use client';

import { PlatformLimits as PlatformLimitsType, PlatformLimitStatus } from '@/types';
import { TextAnalysisUtils } from '@/lib/textAnalysis';

interface PlatformLimitsProps {
  wordCount: number;
  charCount: number;
  platformLimits: PlatformLimitsType & {
    exceeded: PlatformLimitStatus;
  };
}

export default function PlatformLimits({ wordCount, charCount, platformLimits }: PlatformLimitsProps) {
  const platforms = [
    {
      name: 'Twitter',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
        </svg>
      ),
      color: 'blue'
    },
    {
      name: 'Facebook',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      color: 'indigo'
    },
    {
      name: 'Google',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z"/>
          <path d="M23.73 16.2901C24.67 14.4401 25.23 12.3001 25.23 10.0001C25.23 7.70014 24.67 5.56014 23.73 3.71014L21.76 5.48014C22.28 6.15014 22.7 6.92014 22.97 7.77014C23.25 8.63014 23.39 9.56014 23.39 10.5501C23.39 11.5401 23.25 12.4701 22.97 13.3301C22.7 14.1801 22.28 14.9501 21.76 15.6201L23.73 16.2901Z"/>
        </svg>
      ),
      color: 'red'
    }
  ];

  const getStatusColor = (status: boolean | undefined) => {
    if (status) return 'text-red-600 bg-red-100';
    return 'text-green-600 bg-green-100';
  };

  const getStatusText = (exceeded: boolean) => {
    return exceeded ? 'Exceeds' : 'Within limit';
  };

  const getProgressColor = (exceeded: boolean) => {
    return exceeded ? 'bg-red-500' : 'bg-green-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-semibold text-gray-900">Platform Limits</h2>
        <p className="text-sm text-gray-500 mt-1">Check if your text meets platform requirements</p>
      </div>
      
      <div className="p-4 space-y-6">
        {platforms.map((platform, index) => {
          const limits = platformLimits.limits[platform.name.toLowerCase() as keyof typeof platformLimits.limits];
          const exceeded = platformLimits.exceeded[platform.name.toLowerCase() as keyof typeof platformLimits.exceeded];

          const charPercentage = Math.min(100, (charCount / limits.characters) * 100);
          const wordPercentage = Math.min(100, (wordCount / limits.words) * 100);

          return (
            <div key={index} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`text-${platform.color}-600`}>
                    {platform.icon}
                  </div>
                  <span className="font-medium text-gray-900">{platform.name}</span>
                </div>
                <div className="flex space-x-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(exceeded.characters)}`}>
                    {getStatusText(exceeded.characters)}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(exceeded.words)}`}>
                    {getStatusText(exceeded.words)}
                  </span>
                </div>
              </div>

              {/* Character limit progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Characters</span>
                  <span className={`font-medium ${exceeded.characters ? 'text-red-600' : 'text-gray-900'}`}>
                    {charCount.toLocaleString()} / {limits.characters.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(exceeded.characters)}`}
                    style={{ width: `${charPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Word limit progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Words</span>
                  <span className={`font-medium ${exceeded.words ? 'text-red-600' : 'text-gray-900'}`}>
                    {wordCount.toLocaleString()} / {limits.words.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(exceeded.words)}`}
                    style={{ width: `${wordPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}