import { create } from 'zustand';
import { saveToStorage, loadFromStorage } from '../lib/storage';

/**
 * Chat Store
 * Manages all chat sessions and messages
 * Persists to localStorage automatically
 */
const useChatStore = create((set, get) => ({
  // All chat sessions { [sessionId]: { id, title, messages, createdAt } }
  sessions: {},
  
  // Currently active session ID
  activeSessionId: null,
  
  // Initialize store from localStorage
  initFromStorage: () => {
    const saved = loadFromStorage('chat-sessions');
    if (saved?.sessions) {
      set({ 
        sessions: saved.sessions,
        activeSessionId: saved.activeSessionId || null 
      });
    }
  },
  
  // Create a new chat session
  createSession: () => {
    const sessionId = `session-${Date.now()}`;
    const newSession = {
      id: sessionId,
      title: 'New Trip',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    
    set((state) => {
      const updated = {
        sessions: { ...state.sessions, [sessionId]: newSession },
        activeSessionId: sessionId,
      };
      saveToStorage('chat-sessions', updated);
      return updated;
    });
    
    return sessionId;
  },
  
  // Add a message to active session
  addMessage: (message) => {
    const { activeSessionId } = get();
    if (!activeSessionId) return;
    
    set((state) => {
      const session = state.sessions[activeSessionId];
      if (!session) return state;
      
      const updatedSession = {
        ...session,
        messages: [...session.messages, message],
        // Update title based on first user message
        title: session.messages.length === 0 && message.role === 'user'
          ? message.content.slice(0, 40) + (message.content.length > 40 ? '...' : '')
          : session.title,
      };
      
      const updated = {
        sessions: { ...state.sessions, [activeSessionId]: updatedSession },
        activeSessionId,
      };
      
      saveToStorage('chat-sessions', updated);
      return updated;
    });
  },
  
  // Switch to a different session
  setActiveSession: (sessionId) => {
    set((state) => {
      const updated = { activeSessionId: sessionId };
      saveToStorage('chat-sessions', { ...state, ...updated });
      return updated;
    });
  },
  
  // Get active session
  getActiveSession: () => {
    const { sessions, activeSessionId } = get();
    return activeSessionId ? sessions[activeSessionId] : null;
  },
  
  // Delete a session
  deleteSession: (sessionId) => {
    set((state) => {
      const { [sessionId]: removed, ...remainingSessions } = state.sessions;
      const updated = {
        sessions: remainingSessions,
        activeSessionId: state.activeSessionId === sessionId ? null : state.activeSessionId,
      };
      saveToStorage('chat-sessions', updated);
      return updated;
    });
  },
  
  // Clear all sessions
  clearAll: () => {
    set({ sessions: {}, activeSessionId: null });
    saveToStorage('chat-sessions', { sessions: {}, activeSessionId: null });
  },
}));

export default useChatStore;
