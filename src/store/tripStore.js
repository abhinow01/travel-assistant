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
  budget : 'medium',                 // Nearby places { name, address, rating, lat, lng, types }
  
  tripPlan: null, // Full AI response with recommendations
  bestTimeToVisit: null,
  gettingAround: null,
  // UI states
  categories: {
    attractions: [],
    food: [],
    activities: [],
    nearAirport: [],
    nearCenter: []
  },

  activeFilters: {
    category: 'all', // all, attractions, food, activities
    priceRange: 'all', // all, $, $$, $$$, $$$$
    rating: 0, // minimum rating (0-5)
    distance: 'all', // all, near_airport, near_center
    sortBy: 'aiScore' // aiScore, rating, distance, price
  },


  
  places : [], 
  isMapVisible: false,
  selectedPlace: null,
  isLoading: false,
  fetchedDestinations: {},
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
  setBudget: (budget) => {
        set({ budget });
      },
  // Select a place on map
  selectPlace: (place) => {
    set({ selectedPlace: place });
  },
  
  setTripPlan: (tripPlan)=>{
    set({
      tripPlan , 
      bestTimeToVisit : tripPlan.bestTimeToVisit,
      gettingAround : tripPlan.gettingAround
    })
  },
  setplaces : (places)=>{
    const state = get();
    const destinationName = state.destination?.name;
    const categorized = {
      attractions : places.filter(p => 
        p.types?.includes('tourist_attraction') || 
        p.types?.includes('cafe') ||
        p.types?.includes('places_of_worship') 
      ), 
      food : places.filter(p=> 
        p.types?.includes('restaurant') || 

        p.types?.includes('cafe') ||

        p.types?.includes('food') 
      ),
      activities: places.filter(p => 
        p.types?.includes('amusement_park') ||
        p.types?.includes('park') ||
        p.types?.includes('spa')
      ),
      nearAirport: places.filter(p => p.distanceFromAirport && p.distanceFromAirport < 10),
      nearCenter: places.filter(p => p.distanceFromCenter && p.distanceFromCenter < 5)
    }
    const newFetchedDestinations = {...state.fetchedDestinations};
    if(destinationName){
       newFetchedDestinations[destinationName] = true;
    }
    set({places , categories: categorized , fetchedDestinations: newFetchedDestinations})
  },

  hasDataForDestination : (destinationName) =>{
    const state = get();
    return state.fetchedDestinations[destinationName] === true ;
  },
  setFilter : (filterType , value) =>{
    set((state)=> ({
      activeFilters : {...state.activeFilters , [filterType] : value}
    }))
  },

  getFilteredPlaces : ()=>{
    const {places , activeFilters} = get();
    let filtered = [...places];
    if(activeFilters.category !== 'all'){
      filtered = filtered.filter(p => p.category === activeFilters.category)
    }
    if(activeFilters.priceRange !== 'all'){
      const priceLevel = { '$': 1, '$$': 2, '$$$': 3, '$$$$': 4 }[activeFilters.priceRange];
      filtered = filtered.filter(p => p.priceLevel === priceLevel);
    }
    if(activeFilters.rating> 0){
      filtered = filtered.filter(p => (p.rating || 0) >= activeFilters.rating);
    }
    if(activeFilters.distance === 'near_airport'){
      filtered = filtered.filter(p => p.distanceFromAirport && p.distanceFromAirport < 10);
    }else if (activeFilters.distance === 'near_center') {
      filtered = filtered.filter(p => p.distanceFromCenter && p.distanceFromCenter < 5);
    }
    switch(activeFilters.sortBy){
      case 'aiScore' : 
      filtered.sort((a,b) => (b.aiScore || 0) - (a.aiScore || 0))
      break;
      case 'rating':
        filtered.sort((a,b) => (b.rating || 0) - (a.rating || 0))
      break;
      case 'distance' : 
      filtered.sort((a,b) => (a.distanceFromCenter || 999) - (a.distanceFromCenter || 0 ))
      break;
      case 'price': 
      filtered.sort((a, b) => (a.priceLevel || 0) - (b.priceLevel || 0))
    }
    return filtered;
  },
  getTopPlaces : (n = 5)=> {
    const filtered = get().getFilteredPlaces();
    return filtered.slice(0,n);
  },

  selectPlace: (place) => {
    set({ selectedPlace: place });
  },
  setLoading: (isLoading) => {
    set({ isLoading });
  },
  toggleMapVisibility : ()=> {
    set((state) => ({ isMapVisible: !state.isMapVisible }));
  },
  // Reset trip context
  resetTrip: () => {
    set({
      destination: null,
      days: null,
      preferences: [],
      budget : 'medium',
      tripPlan : null,
      bestTimeToVisit : null,
      gettingAround : null,
      places: [],
      categories : {
        attractions : [],
        food : [],
        activities: [],
        nearAirport: [],
        nearCenter: []
      },
      isMapVisible: false,
      selectedPlace: null,
      activeFilters: {
        category: 'all',
        priceRange: 'all',
        rating: 0,
        distance: 'all',
        sortBy: 'aiScore'
      }
    });
  },
  
  // Get complete trip context
  getTripContext: () => {
    const state = get();
    return {
      destination: state.destination,
      days: state.days,
      preferences: state.preferences,
      budget: state.budget,
      places: state.places,
      tripPlan : state.tripPlan
    };
  },
}),
{
  name: 'trip-storage',
  partialize : (state) => ({
        destination: state.destination,
        days: state.days,
        preferences: state.preferences,
        budget: state.budget,
        tripPlan: state.tripPlan,
        bestTimeToVisit: state.bestTimeToVisit,
        gettingAround: state.gettingAround,
        places: state.places, // PERSIST PLACES
        categories: state.categories,
        fetchedDestinations: state.fetchedDestinations,
        activeFilters: state.activeFilters,
  })
}
);

export default useTripStore;
