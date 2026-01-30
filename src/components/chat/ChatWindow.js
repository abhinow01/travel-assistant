'use client';

import { useEffect, useRef } from 'react';
import { useChat } from 'ai/react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import useChatStore from '../../store/chatStore';
import useTripStore from '../../store/tripStore';
import { parseIntent } from '../../lib/intentParser';
import { fetchNearbyPlaces } from '../../lib/places';

/**
 * ChatWindow Component
 * Main chat interface with AI-powered responses via Vercel AI SDK
 */
export default function ChatWindow() {
  const messagesEndRef = useRef(null);
  const { addMessage, getActiveSession } = useChatStore();
  const { setDestination, setDays, addPreference, setPlaces } = useTripStore();
  
  const activeSession = getActiveSession();
  const storedMessages = activeSession?.messages || [];
  
  // Vercel AI SDK hook for streaming chat with OpenAI
  const { messages, append, isLoading } = useChat({
    api: '/api/chat',
    onFinish: async (message) => {
      // Save AI response to our store
      const assistantMessage = {
        role: 'assistant',
        content: message.content,
        timestamp: new Date().toISOString(),
      };
      addMessage(assistantMessage);
      
      // Parse AI response for trip information
      await extractTripInfo(message.content);
    },
    onError: (error) => {
      console.error('AI Chat error:', error);
      const errorMessage = {
        role: 'assistant',
        content: "I apologize, but I encountered an error. Please make sure your OpenAI API key is configured correctly in your environment variables.",
        timestamp: new Date().toISOString(),
      };
      addMessage(errorMessage);
    },
  });
  
  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [storedMessages, isLoading]);
  
  // Send initial greeting for new chats
  useEffect(() => {
    if (activeSession && storedMessages.length === 0) {
      const greetingMessage = {
        role: 'assistant',
        content: "👋 Hi! I'm your AI-powered travel assistant. I can help you plan amazing trips! Just tell me where you'd like to go.\n\nTry something like: 'Plan a 5 day trip to Bali' or 'I want to visit Paris next month'",
        timestamp: new Date().toISOString(),
      };
      addMessage(greetingMessage);
    }
  }, [activeSession?.id]);
  
  // Extract trip information from user message AND AI response
  const extractTripInfo = async (content) => {
    const intent = parseIntent(content);
    
    if (intent.destination) {
      setDestination(intent.destination);
      
      // Fetch nearby places for this destination
      const places = await fetchNearbyPlaces(intent.destination, intent.preferences);
      setPlaces(places);
    }
    
    if (intent.days) {
      setDays(intent.days);
    }
    
    if (intent.preferences.length > 0) {
      intent.preferences.forEach(pref => addPreference(pref));
    }
  };
  
  const handleSend = async (content) => {
    if (!content.trim()) return;
    
    // Add user message to our store
    const userMessage = {
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMessage);
    
    // Extract trip info from user message immediately for faster UI
    await extractTripInfo(content);
    
    // Send to AI for natural language response
    await append({
      role: 'user',
      content,
    });
  };
  
  if (!activeSession) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-50 to-white">
        <div className="text-center">
          <div className="text-6xl mb-4">✈️</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
            Start Planning Your Trip
          </h2>
          <p className="text-gray-500">
            Create a new chat to begin
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-white">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Display stored messages */}
          {storedMessages.map((message, index) => (
            <ChatMessage key={`stored-${index}`} message={message} />
          ))}
          
          {/* Show loading indicator while AI is thinking */}
          {isLoading && (
            <div className="flex w-full mb-4 justify-start animate-slide-up">
              <div className="max-w-[75%] rounded-2xl px-5 py-3 bg-white border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm text-gray-500">AI is planning...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      {/* Input area */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
}
