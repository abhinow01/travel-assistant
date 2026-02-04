'use client';

import { useEffect, useRef } from 'react';
import { useChat } from 'ai/react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import useChatStore from '../../store/chatStore';
import useTripStore from '../../store/tripStore';
import { parseIntent } from '../../lib/intentParser';

/**
 * Enhanced ChatWindow Component
 * Integrates Gemini AI + Google Places for intelligent trip planning
 */
export default function ChatWindow() {
  const messagesEndRef = useRef(null);
  const { addMessage, getActiveSession } = useChatStore();
  const { 
    setDestination, 
    setDays, 
    addPreference, 
    setPlaces, 
    setTripPlan,
    setLoading,
    hasDataForDestination,
    setBudget 
  } = useTripStore();
  
  const activeSession = getActiveSession();
  const storedMessages = activeSession?.messages || [];
  const hydrated = useChatStore((s) => s.hydrated);
  // Check if this is a new chat (no messages yet)
const isNewChat =
  hydrated && storedMessages.length === 0;  
  // Vercel AI SDK hook for conversational responses
  const { messages, append, isLoading } = useChat({
    api: '/api/chat',
    onFinish: async (message) => {
      const assistantMessage = {
        role: 'assistant',
        content: message.content,
        timestamp: new Date().toISOString(),
      };
      addMessage(assistantMessage);
    },
    onError: (error) => {
      console.error('AI Chat error:', error);
      const errorMessage = {
        role: 'assistant',
        content: "I apologize, but I encountered an error. Please try again.",
        timestamp: new Date().toISOString(),
      };
      addMessage(errorMessage);
    },
  });
  
  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [storedMessages, isLoading]);
  
  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };
    const categorizePlace = (types) => {
    if (types.some(t => ['tourist_attraction', 'museum', 'place_of_worship'].includes(t))) {
      return 'attractions';
    }
    if (types.some(t => ['restaurant', 'cafe', 'food'].includes(t))) {
      return 'food';
    }
    if (types.some(t => ['amusement_park', 'park', 'spa'].includes(t))) {
      return 'activities';
    }
    return 'attractions';
  };

  // Merge Google Places with AI recommendations
  const mergePlacesWithAI = (googlePlaces, aiRecommendations, destination) => {
    const merged = googlePlaces.map(place => {
      // Find matching AI recommendation
      const aiRec = aiRecommendations.find(rec => 
        rec.name.toLowerCase().includes(place.name.toLowerCase()) ||
        place.name.toLowerCase().includes(rec.name.toLowerCase())
      );
      
      // Calculate distances
      const distanceFromCenter = destination.cityCenter ? 
        calculateDistance(
          place.location.lat, 
          place.location.lng,
          destination.cityCenter.lat,
          destination.cityCenter.lng
        ) : null;
        
      const distanceFromAirport = destination.airport ?
        calculateDistance(
          place.location.lat,
          place.location.lng,
          destination.airport.lat,
          destination.airport.lng
        ) : null;
      
      return {
        ...place,
        aiScore: aiRec?.aiScore || Math.floor(place.rating * 20), // Fallback: convert 5-star to 100-point
        aiReason: aiRec?.why || aiRec?.tips || 'Highly rated location',
        priority: aiRec?.priority || 'medium',
        bestTime: aiRec?.bestTime || aiRec?.bestTimeOfDay,
        visitDuration: aiRec?.duration,
        category: aiRec?.category || categorizePlace(place.types),
        distanceFromCenter: distanceFromCenter ? Math.round(distanceFromCenter * 10) / 10 : null,
        distanceFromAirport: distanceFromAirport ? Math.round(distanceFromAirport * 10) / 10 : null,
      };
    });
    
    // Sort by AI score
    return merged.sort((a, b) => b.aiScore - a.aiScore);
  };
  
  
  const handleSend = async (content) => {
    if (!content.trim()) return;
    
    // Add user message
    const userMessage = {
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMessage);
    
    // Parse basic intent for immediate UI updates
    const intent = parseIntent(content);
    
    if (intent.destination || intent.days || intent.preferences.length > 0) {
      setLoading(true);
      
      try {
        const destinationName = intent.destination?.name || content;
        if(hasDataForDestination(destinationName)){
          const responseText = `Welcome back to ${destinationName}! I still have your ${places.length} saved recommendations ready. Check the map to explore them! 

Would you like me to:
- Refine your search with different filters?
- Find specific types of places?
- Create a detailed day-by-day itinerary?`;

          const aiMessage = {
            role: 'assistant',
            content: responseText,
            timestamp: new Date().toISOString(),
          };
          addMessage(aiMessage);
          setLoading(false);
          return;
        }
        // 1. Call Gemini AI for comprehensive trip plan
        const geminiResponse = await fetch('/api/gemini-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destination: intent.destination?.name || content,
            duration: intent.days || 3,
            interests: intent.preferences,
            budget: 'medium'
          })
        });
        
        const geminiData = await geminiResponse.json();
        
        if (!geminiData.success) {
          throw new Error(geminiData.error || 'Failed to generate trip plan');
        }
        
        const tripPlan = geminiData.data;
        
        // Update trip store with AI plan
        setDestination(tripPlan.destination);
        setDays(intent.days || tripPlan.dayByDayPlan?.length || 3);
        setTripPlan(tripPlan);
        
        // 2. Fetch real places from Google Maps (parallel requests)
        const placesRequests = [
          // Tourist attractions
          fetch('/api/places', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              location: tripPlan.destination.coordinates,
              radius: 20000,
              type: 'tourist_attraction'
            })
          }),
          
          // Restaurants
          fetch('/api/places', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              location: tripPlan.destination.coordinates,
              radius: 10000,
              type: 'restaurant'
            })
          }),
        ]
          // Near airport (if available)
if (tripPlan.destination.airport?.lat && tripPlan.destination.airport?.lng) {
          placesRequests.push(
            fetch('/api/places', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                location: {
                  lat: tripPlan.destination.airport.lat,
                  lng: tripPlan.destination.airport.lng
                },
                radius: 5000,
                type: 'tourist_attraction'
              })
            })
          );
        }

        const placesResponses = await Promise.all(placesRequests);
        const placesData = await Promise.all(placesResponses.map(r => r.json()));
        
        // 3. Combine all places
        // const allGooglePlaces = [
        //   ...placesData[0].data.places,
        //   ...placesData[1].data.places,
        //   ...placesData[2].data.places
        // ];
      
        const allGooglePlaces = [];
        placesData.forEach(data => {
          if (data.success && data.data?.places) {
            allGooglePlaces.push(...data.data.places);
          }
        });
        // 4. Merge with AI recommendations
        const allAiRecs = [
          ...(tripPlan.recommendations.mustSee || []),
          ...(tripPlan.recommendations.food || []),
          ...(tripPlan.recommendations.activities || []),
          ...(tripPlan.recommendations.nearAirport || [])
        ];
        
        const mergedPlaces = mergePlacesWithAI(
          allGooglePlaces,
          allAiRecs,
          tripPlan.destination
        );
        
        // 5. Update places in store
        setPlaces(mergedPlaces);
        const topPlaces = mergedPlaces.slice(0, 3).map(p => p.name).join(', ');
        // 6. Generate conversational response
        const responseText = `Perfect! I've created a ${tripPlan.dayByDayPlan?.length || intent.days}-day plan for ${tripPlan.destination.name}! 🌍

Best Time to Visit:${tripPlan.bestTimeToVisit?.months.join(', ')}
${tripPlan.bestTimeToVisit?.reason}

Getting Around: ${tripPlan.gettingAround?.recommended}
${tripPlan.gettingAround?.tips}

I've found ${mergedPlaces.length} amazing places for you, all ranked and ready to explore on the map! The top recommendation is ${topPlaces}.

Would you like me to provide more details about any specific place, or help you create a day-by-day itinerary?`;

        const aiMessage = {
          role: 'assistant',
          content: responseText,
          timestamp: new Date().toISOString(),
        };
        addMessage(aiMessage);
        
      } catch (error) {
        console.error('Trip planning error:', error);
        const errorMsg = {
          role: 'assistant',
          content: `I encountered an error while planning your trip: ${error.message}. Please try again or rephrase your request.`,
          timestamp: new Date().toISOString(),
        };
        addMessage(errorMsg);
      } finally {
        setLoading(false);
      }
    } else {
      // For general questions, use conversational AI
      await append({
        role: 'user',
        content,
      });
    }
  };
  if (!hydrated) {
  return null; // or loading spinner
}
  if (!activeSession) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-white to-transparent ">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
          Which place do you want to explore ? 
          </h2>
          <p className="text-gray-500">
            Create a new chat to begin
          </p>
        </div>
      </div>
    );
  }
  
  // New chat layout - centered input
  if (isNewChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-blue-50 via-white to-blue-50 px-6">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-8 animate-fade-in">
            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Which place do you want to explore ? 
            </h1>
            <p className="text-lg text-gray-600">
              Powered by AI • Real Google Maps data • Personalized rankings
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-2xl p-2 border border-gray-200">
            <ChatInput onSend={handleSend} disabled={isLoading} />
          </div>
          
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => handleSend("Plan a 5 day trip to Bali")}
              className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-full text-sm border border-gray-200 transition-all hover:shadow-md"
            >
              🏝️ 5 days in Bali
            </button>
            <button
              onClick={() => handleSend("I want to visit Paris for a week")}
              className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-full text-sm border border-gray-200 transition-all hover:shadow-md"
            >
              🗼 Week in Paris
            </button>
            <button
              onClick={() => handleSend("Weekend trip to Tokyo with great food")}
              className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-full text-sm border border-gray-200 transition-all hover:shadow-md"
            >
              🗾 Tokyo foodie weekend
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  // Chat layout - messages + input at bottom
  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-white">
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-3xl mx-auto">
          {storedMessages.map((message, index) => (
            <ChatMessage key={`stored-${index}`} message={message} />
          ))}
          
          {isLoading && (
            <div className="flex w-full mb-4 justify-start animate-slide-up">
              <div className="max-w-[75%] rounded-2xl px-5 py-3 bg-white border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm text-gray-500">Planning your perfect trip...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
}