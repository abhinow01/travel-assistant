'use client';

import { useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import MapPanel from '../components/map/MapPanel';
import TripSummary from '../components/trip/TripSummary';
import PlacesList from '../components/trip/PlacesList';
import useChatStore from '../store/chatStore';
import useTripStore from '../store/tripStore';
import initFromStorage from '../store/chatStore'
/**
 * Main Page Component
 * Three-panel layout: Sidebar | Chat | Map+Places
 */
export default function Home() {
  const { createSession, activeSessionId } = useChatStore();
  const { isMapVisible } = useTripStore();
  const initialized = useRef(false);
const hydrate = useChatStore((s) => s.hydrate);
const ensureSession = useChatStore((s) => s.ensureSession);
const hydrated = useChatStore((s) => s.hydrated);
  // Create initial session on mount if none exists
  // useEffect(() => {
  //   if(initialized.current) return ;
  //   initialized.current = true;
  //   const { initFromStorage, createSession } = useChatStore.getState();
  //   initFromStorage();
  //  setTimeout(()=>{
  //   const state = useChatStore.getState();
  //   const hasNoSessions = Object.keys(state.sessions).length === 0 ;
  //   if(hasNoSessions){
  //     createSession();
  //   }
  //  },0)
  // }, [activeSessionId]);
useEffect(() => {
  hydrate();
}, []);

useEffect(() => {
  if (hydrated) {
    ensureSession();
  }
}, [hydrated]);
  
  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar - Chat sessions */}
      <Sidebar />
      
      {/* Main content - Chat window */}
      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow />
      </div>
      
      {/* Right panel - Map and places (shows when destination detected) */}
      {isMapVisible && (
        <div className="w-[480px] flex flex-col bg-white border-l border-gray-200 shadow-xl">
          {/* Trip summary */}
          <TripSummary />
          
          {/* Map */}
          <div className="flex-1 min-h-0">
            <MapPanel />
          </div>
          
          {/* Places list */}
          <div className="max-h-[40%] overflow-y-auto">
            <PlacesList />
          </div>
        </div>
      )}
    </div>
  );
}
