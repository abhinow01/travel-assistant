'use client';

/**
 * ChatMessage Component
 * Displays individual messages with role-based styling
 */
export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  
  return (
    <div 
      className={`flex w-full mb-4 animate-slide-up ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      <div 
        className={`max-w-[75%] rounded-2xl px-5 py-3 ${
          isUser 
            ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30' 
            : 'bg-white border border-gray-200 text-gray-800 shadow-sm'
        }`}
      >
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
        
        {!isUser && (
          <div className="mt-2 text-xs text-gray-400">
            Travel Assistant
          </div>
        )}
      </div>
    </div>
  );
}
