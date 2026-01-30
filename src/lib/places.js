/**
 * Places API Utilities
 * Handles fetching nearby places using Google Places API
 */

/**
 * Fetch nearby places for a destination
 * Uses Google Places Nearby Search
 */
export const fetchNearbyPlaces = async (destination, preferences = []) => {
  if (!destination?.lat || !destination?.lng) {
    return [];
  }
  
  // Determine place types based on preferences
  const types = getPlaceTypes(preferences);
  
  try {
    // In a real implementation, this would call Google Places API
    // For now, return mock data that will be replaced with real API calls
    return getMockPlaces(destination, types);
  } catch (error) {
    console.error('Error fetching places:', error);
    return [];
  }
};

/**
 * Map preferences to Google Places types
 */
const getPlaceTypes = (preferences) => {
  const typeMap = {
    'beach': ['beach', 'natural_feature'],
    'adventure': ['park', 'natural_feature', 'hiking_area'],
    'food': ['restaurant', 'cafe', 'food'],
    'culture': ['museum', 'art_gallery', 'historical_landmark'],
    'nightlife': ['night_club', 'bar'],
    'shopping': ['shopping_mall', 'store'],
    'nature': ['park', 'natural_feature'],
    'relaxation': ['spa', 'park'],
  };
  
  if (preferences.length === 0) {
    return ['tourist_attraction', 'museum', 'restaurant'];
  }
  
  const types = new Set();
  preferences.forEach(pref => {
    const mapped = typeMap[pref] || [];
    mapped.forEach(t => types.add(t));
  });
  
  return Array.from(types);
};

/**
 * Mock places data - will be replaced with real API
 * This provides realistic demo data for each destination
 */
const getMockPlaces = (destination, types) => {
  const mockData = {
    'Goa': [
      { name: 'Baga Beach', address: 'Baga, Goa', rating: 4.5, lat: 15.5550, lng: 73.7516, types: ['beach', 'tourist_attraction'] },
      { name: 'Basilica of Bom Jesus', address: 'Old Goa', rating: 4.7, lat: 15.5008, lng: 73.9114, types: ['church', 'historical_landmark'] },
      { name: 'Fort Aguada', address: 'Candolim, Goa', rating: 4.4, lat: 15.4909, lng: 73.7730, types: ['historical_landmark', 'tourist_attraction'] },
      { name: 'Dudhsagar Falls', address: 'Mollem, Goa', rating: 4.6, lat: 15.3144, lng: 74.3144, types: ['waterfall', 'natural_feature'] },
      { name: "Thalassa Greek Taverna", address: 'Vagator, Goa', rating: 4.5, lat: 15.5990, lng: 73.7346, types: ['restaurant', 'food'] },
    ],
    'Bali': [
      { name: 'Uluwatu Temple', address: 'Pecatu, Bali', rating: 4.7, lat: -8.8290, lng: 115.0851, types: ['temple', 'tourist_attraction'] },
      { name: 'Tegallalang Rice Terrace', address: 'Ubud, Bali', rating: 4.5, lat: -8.4347, lng: 115.2827, types: ['natural_feature', 'tourist_attraction'] },
      { name: 'Tanah Lot Temple', address: 'Beraban, Bali', rating: 4.6, lat: -8.6212, lng: 115.0868, types: ['temple', 'tourist_attraction'] },
      { name: 'Sacred Monkey Forest', address: 'Ubud, Bali', rating: 4.5, lat: -8.5195, lng: 115.2585, types: ['park', 'tourist_attraction'] },
      { name: 'Seminyak Beach', address: 'Seminyak, Bali', rating: 4.4, lat: -8.6905, lng: 115.1682, types: ['beach', 'tourist_attraction'] },
    ],
    'Paris': [
      { name: 'Eiffel Tower', address: 'Champ de Mars, Paris', rating: 4.7, lat: 48.8584, lng: 2.2945, types: ['tourist_attraction', 'historical_landmark'] },
      { name: 'Louvre Museum', address: 'Rue de Rivoli, Paris', rating: 4.7, lat: 48.8606, lng: 2.3376, types: ['museum', 'art_gallery'] },
      { name: 'Notre-Dame Cathedral', address: 'Parvis Notre-Dame, Paris', rating: 4.7, lat: 48.8530, lng: 2.3499, types: ['church', 'historical_landmark'] },
      { name: 'Arc de Triomphe', address: 'Place Charles de Gaulle, Paris', rating: 4.6, lat: 48.8738, lng: 2.2950, types: ['historical_landmark', 'tourist_attraction'] },
      { name: 'Montmartre', address: 'Montmartre, Paris', rating: 4.6, lat: 48.8867, lng: 2.3431, types: ['neighborhood', 'tourist_attraction'] },
    ],
  };
  
  return mockData[destination.name] || [];
};

/**
 * Real Google Places API call (to be implemented)
 */
export const fetchPlacesFromGoogle = async (lat, lng, types, apiKey) => {
  // This will be implemented when Google Maps API is set up
  // Uses Places Nearby Search API
  
  const radius = 5000; // 5km radius
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${types[0]}&key=${apiKey}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    return data.results.slice(0, 8).map(place => ({
      name: place.name,
      address: place.vicinity,
      rating: place.rating,
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng,
      types: place.types,
    }));
  } catch (error) {
    console.error('Google Places API error:', error);
    return [];
  }
};
