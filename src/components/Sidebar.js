'use client';

import { useEffect , useState } from 'react';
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
  
  // Load from localStorage on mount
  useEffect(() => {
    initFromStorage();
  }, []);
  const [isOpen , setIsOpen ] = useState(true)
  const sessionList = Object.values(sessions).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  
  return (
    <>
    {
      !isOpen && (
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
      )
    }
    <div className={` transition  bg-white text-white  flex flex-col h-full ${
      isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 shadow-md rounded-lg ">
        <h1 className="flex items-center justify-center">
          <Image
          width={30}
          height={30}
          src="/agoda-icon.svg"
          />
        </h1>
        <button onClick={()=>setIsOpen(!isOpen)} className='p-2 border text-black border-black rounded-lg bg-transparent'>I</button>
      </div>
      
      {/* New Chat Button */}
      <div className="p-4">
        <button
          onClick={createSession}
          className="w-full px-4 py-2 bg-white hover:bg-black text-black  hover:text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-lg"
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
                className={`group bg-white p-3 hover:bg-black rounded-lg cursor-pointer transition-all ${
                  activeSessionId === session.id
                    ? 'bg-black/60 '
                    : ' '
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {session.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {session.messages.length} {session.messages.length === 1 ? 'message' : 'messages'}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSession(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 transition-opacity"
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
      <div className="p-4 border-t border-gray-800 text-xs text-gray-400">
        <p>AI Travel Assistant</p>
        <p className="mt-1">Plan your perfect trip</p>
      </div>
    </div>
    </>
  );
}
