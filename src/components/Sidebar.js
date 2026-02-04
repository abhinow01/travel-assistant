'use client';

import { useEffect, useState } from 'react';
import useChatStore from '../store/chatStore';
import Image from 'next/image';

/**
 * Sidebar Component
 * Chat session management and history
 */
export default function Sidebar() {
  const { 
    sessions, 
    activeSessionId, 
    createSession, 
    setActiveSession, 
    deleteSession,
    initFromStorage,
  } = useChatStore();
  
  const [isOpen, setIsOpen] = useState(true);
  

  
  const sessionList = Object.values(sessions).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  
  return (
    <>
      {/* Toggle Button (visible when sidebar is closed) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-3 bg-white border border-gray-200 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
          aria-label="Open sidebar"
        >
          <svg 
            className="w-5 h-5 text-gray-700" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 6h16M4 12h16M4 18h16" 
            />
          </svg>
        </button>
      )}

      {/* Sidebar Container - Uses conditional rendering to remove from layout */}
      <div className={`
        transition-all duration-300 ease-in-out
        ${isOpen ? 'w-64' : 'w-0'}
        bg-white flex-shrink-0 relative
      `}>
        <div className={`
          w-64 h-full bg-white flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          border-r border-gray-200
        `}>
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Image
                width={32}
                height={32}
                src="/agoda-icon.svg"
                alt="Travel Assistant"
              />
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg 
                className="w-5 h-5" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M11 19l-7-7 7-7m8 14l-7-7 7-7" 
                />
              </svg>
            </button>
          </div>
          
          {/* New Chat Button */}
          <div className="p-4">
            <button
              onClick={createSession}
              className="w-full px-4 py-2 bg-white hover:bg-black text-black  hover:text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <svg 
                className="w-5 h-5" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M12 4v16m8-8H4" 
                />
              </svg>
              New Trip
            </button>
          </div>
          
          {/* Chat Sessions */}
          <div className="flex-1 overflow-y-auto px-2">
            {sessionList.length === 0 ? (
              <div className="text-center text-gray-500 py-8 px-4">
                <p className="text-sm">No trips yet</p>
                <p className="text-xs mt-1">Start planning your adventure!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {sessionList.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => setActiveSession(session.id)}
                    className={`bg-white text-black  px-3 py-2  hover:bg-black hover:text-white rounded-lg cursor-pointer transition-all ${
                      activeSessionId === session.id
                        ? 'bg-black/60'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {session.title}
                        </p>
                        <p className={`text-xs mt-1 ${
                          activeSessionId === session.id 
                            ? 'text-gray-300' 
                            : 'text-gray-500'
                        }`}>
                          {session.messages.length} {session.messages.length === 1 ? 'message' : 'messages'}
                        </p>
                      </div>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSession(session.id);
                        }}
                        className={`group-hover:opacity-100 transition-opacity ${
                          activeSessionId === session.id
                            ? 'text-gray-300 hover:text-red-400'
                            : 'text-gray-400 hover:text-red-500'
                        }`}
                      >
                        <svg 
                          className="w-4 h-4" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" 
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="p-4 border-t border-gray-200 text-xs text-gray-500">
            <p className="font-medium">AI Travel Assistant</p>
            <p className="mt-1">Plan your perfect trip</p>
          </div>
        </div>
      </div>
    </>
  );
}