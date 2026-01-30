/**
 * Intent Parser
 * Simple rule-based extraction of trip information from user messages
 * This is where the "AI" intelligence lives - detecting destination, duration, preferences
 */

// Common destinations with coordinates
const DESTINATIONS = {
  'goa': { name: 'Goa', lat: 15.2993, lng: 74.1240, country: 'India' },
  'bali': { name: 'Bali', lat: -8.3405, lng: 115.0920, country: 'Indonesia' },
  'paris': { name: 'Paris', lat: 48.8566, lng: 2.3522, country: 'France' },
  'tokyo': { name: 'Tokyo', lat: 35.6762, lng: 139.6503, country: 'Japan' },
  'dubai': { name: 'Dubai', lat: 25.2048, lng: 55.2708, country: 'UAE' },
  'new york': { name: 'New York', lat: 40.7128, lng: -74.0060, country: 'USA' },
  'london': { name: 'London', lat: 51.5074, lng: -0.1278, country: 'UK' },
  'bangkok': { name: 'Bangkok', lat: 13.7563, lng: 100.5018, country: 'Thailand' },
  'singapore': { name: 'Singapore', lat: 1.3521, lng: 103.8198, country: 'Singapore' },
  'sydney': { name: 'Sydney', lat: -33.8688, lng: 151.2093, country: 'Australia' },
  'barcelona': { name: 'Barcelona', lat: 41.3851, lng: 2.1734, country: 'Spain' },
  'rome': { name: 'Rome', lat: 41.9028, lng: 12.4964, country: 'Italy' },
  'istanbul': { name: 'Istanbul', lat: 41.0082, lng: 28.9784, country: 'Turkey' },
  'maldives': { name: 'Maldives', lat: 3.2028, lng: 73.2207, country: 'Maldives' },
  'santorini': { name: 'Santorini', lat: 36.3932, lng: 25.4615, country: 'Greece' },
};

// Preferences keywords
const PREFERENCES_MAP = {
  'beach': ['beach', 'beaches', 'seaside', 'ocean', 'coastal'],
  'adventure': ['adventure', 'hiking', 'trekking', 'climbing', 'outdoor'],
  'food': ['food', 'cuisine', 'culinary', 'restaurant', 'dining', 'foodie'],
  'culture': ['culture', 'cultural', 'museum', 'art', 'history', 'heritage'],
  'nightlife': ['nightlife', 'party', 'club', 'bar', 'night'],
  'shopping': ['shopping', 'shop', 'market', 'mall', 'boutique'],
  'nature': ['nature', 'wildlife', 'park', 'natural', 'scenic'],
  'relaxation': ['relax', 'spa', 'peaceful', 'quiet', 'calm', 'wellness'],
};

/**
 * Extract destination from user message
 */
export const extractDestination = (message) => {
  const lowerMessage = message.toLowerCase();
  
  for (const [key, destination] of Object.entries(DESTINATIONS)) {
    if (lowerMessage.includes(key)) {
      return destination;
    }
  }
  
  return null;
};

/**
 * Extract number of days from message
 */
export const extractDays = (message) => {
  const lowerMessage = message.toLowerCase();
  
  // Pattern: "3 day", "5 days", "a week" (7 days), "weekend" (2 days)
  const dayPatterns = [
    /(\d+)\s*days?/i,
    /(\d+)\s*day/i,
    /(\d+)\s*nights?/i,
  ];
  
  for (const pattern of dayPatterns) {
    const match = message.match(pattern);
    if (match) {
      return parseInt(match[1]);
    }
  }
  
  // Special cases
  if (lowerMessage.includes('week') || lowerMessage.includes('7 days')) {
    return 7;
  }
  
  if (lowerMessage.includes('weekend') || lowerMessage.includes('2 days')) {
    return 2;
  }
  
  return null;
};

/**
 * Extract preferences from message
 */
export const extractPreferences = (message) => {
  const lowerMessage = message.toLowerCase();
  const foundPreferences = [];
  
  for (const [preference, keywords] of Object.entries(PREFERENCES_MAP)) {
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        foundPreferences.push(preference);
        break;
      }
    }
  }
  
  return foundPreferences;
};

/**
 * Parse complete intent from user message
 */
export const parseIntent = (message) => {
  return {
    destination: extractDestination(message),
    days: extractDays(message),
    preferences: extractPreferences(message),
  };
};

/**
 * Generate assistant response based on parsed intent
 */
export const generateResponse = (intent, currentContext) => {
  const { destination, days, preferences } = intent;
  
  // New trip detected
  if (destination && !currentContext.destination) {
    let response = `Great choice! ${destination.name} is an amazing destination. `;
    
    if (days) {
      response += `I'll help you plan a perfect ${days}-day trip. `;
    } else {
      response += `How many days are you planning to stay? `;
    }
    
    if (preferences.length > 0) {
      response += `I see you're interested in ${preferences.join(', ')}. `;
    }
    
    response += `Let me show you some great places to visit!`;
    return response;
  }
  
  // Update duration
  if (days && currentContext.destination && !currentContext.days) {
    return `Perfect! A ${days}-day trip to ${currentContext.destination.name} sounds wonderful. Let me find the best places for you.`;
  }
  
  // Add preferences
  if (preferences.length > 0 && currentContext.destination) {
    return `Got it! I'll focus on ${preferences.join(', ')} options in ${currentContext.destination.name}.`;
  }
  
  // Default greeting
  if (!destination && !days) {
    return "Hi! I'm your personal travel assistant. Tell me where you'd like to go, and I'll help you plan an amazing trip! For example, you can say 'Plan a 3 day trip to Bali' or 'I want to visit Paris for a week'.";
  }
  
  return "Let me help you with that!";
};
