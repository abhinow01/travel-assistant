import { create } from 'zustand';

/**
 * Trip Store
 * Manages the current trip context extracted from conversations
 * This is the "intelligence" layer - syncs with chat messages
 */
const useTripStore = create((set, get) => ({
  // Trip context
  destination: null,          // { name: 'Goa', lat: 15.2993, lng: 74.1240 }
  days: null,                 // Number of days
  preferences: [],            // Array of preferences (beach, adventure, food, etc.)
  places: [],                 // Nearby places { name, address, rating, lat, lng, types }
  
  // UI states
  isMapVisible: false,
  selectedPlace: null,
  
  // Update destination
  setDestination: (destination) => {
    set({ 
      destination,
      isMapVisible: !!destination,
    });
  },
  
  // Update trip duration
  setDays: (days) => {
    set({ days });
  },
  
  // Add preference
  addPreference: (preference) => {
    set((state) => ({
      preferences: [...new Set([...state.preferences, preference])],
    }));
  },
  
  // Set all preferences
  setPreferences: (preferences) => {
    set({ preferences });
  },
  
  // Update nearby places
  setPlaces: (places) => {
    set({ places });
  },
  
  // Select a place on map
  selectPlace: (place) => {
    set({ selectedPlace: place });
  },
  
  // Reset trip context
  resetTrip: () => {
    set({
      destination: null,
      days: null,
      preferences: [],
      places: [],
      isMapVisible: false,
      selectedPlace: null,
    });
  },
  
  // Get complete trip context
  getTripContext: () => {
    const state = get();
    return {
      destination: state.destination,
      days: state.days,
      preferences: state.preferences,
      places: state.places,
    };
  },
}));

export default useTripStore;
