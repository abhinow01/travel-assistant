import { create } from "zustand";
import { saveToStorage, loadFromStorage } from "../lib/storage";

const useChatStore = create((set, get) => ({
  sessions: {},
  activeSessionId: null,
  hydrated: false, // 👈 important

  // Run ONLY on client
  hydrate: () => {
    if (get().hydrated) return;

    const saved = loadFromStorage("chat-sessions");

    if (saved?.sessions) {
      set({
        sessions: saved.sessions,
        activeSessionId: saved.activeSessionId,
        hydrated: true,
      });
    } else {
      set({ hydrated: true });
    }
  },

  ensureSession: () => {
    const { sessions, activeSessionId } = get();

    if (!activeSessionId || !sessions[activeSessionId]) {
      get().createSession();
    }
  },

  createSession: () => {
    const id = `session-${Date.now()}`;

    const session = {
      id,
      title: "New Trip",
      messages: [],
      createdAt: new Date().toISOString(),
    };

    set((s) => {
      const updated = {
        sessions: {
          ...s.sessions,
          [id]: session,
        },
        activeSessionId: id,
      };

      saveToStorage("chat-sessions", updated);
      return updated;
    });

    return id;
  },

  addMessage: (message) => {
    const { activeSessionId } = get();
    if (!activeSessionId) return;

    set((s) => {
      const session = s.sessions[activeSessionId];
      if (!session) return s;

      const updatedSession = {
        ...session,
        messages: [...session.messages, message],

        title:
          session.messages.length === 0 &&
          message.role === "user"
            ? message.content.slice(0, 40) +
              (message.content.length > 40 ? "..." : "")
            : session.title,
      };

      const updated = {
        sessions: {
          ...s.sessions,
          [activeSessionId]: updatedSession,
        },
        activeSessionId,
      };

      saveToStorage("chat-sessions", updated);
      return updated;
    });
  },

  setActiveSession: (id) => {
    set((s) => {
      const updated = { ...s, activeSessionId: id };
      saveToStorage("chat-sessions", updated);
      return updated;
    });
  },

  getActiveSession: () => {
    const { sessions, activeSessionId } = get();
    return activeSessionId ? sessions[activeSessionId] : null;
  },

  deleteSession: (id) => {
    set((s) => {
      const { [id]: _, ...rest } = s.sessions;

      const updated = {
        sessions: rest,
        activeSessionId:
          s.activeSessionId === id ? null : s.activeSessionId,
      };

      saveToStorage("chat-sessions", updated);
      return updated;
    });
  },

  clearAll: () => {
    const cleared = {
      sessions: {},
      activeSessionId: null,
    };

    set(cleared);
    saveToStorage("chat-sessions", cleared);
  },
}));

export default useChatStore;