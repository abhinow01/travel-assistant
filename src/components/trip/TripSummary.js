'use client';

import useTripStore from '../../store/tripStore';

/**
 * TripSummary Component
 * Displays current trip context (destination, days, preferences)
 */
export default function TripSummary() {
  const { destination, days, preferences } = useTripStore();
  
  if (!destination) {
    return null;
  }
  
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white p-6 shadow-lg">
      <div className="flex items-start gap-4">
        <div className="text-4xl">✈️</div>
        
        <div className="flex-1">
          <h2 className="text-2xl font-bold mb-2">
            {destination.name}
          </h2>
          
          <div className="flex flex-wrap gap-3 text-sm">
            {days && (
              <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1">
                <span>📅</span>
                <span>{days} {days === 1 ? 'day' : 'days'}</span>
              </div>
            )}
            
            {preferences.length > 0 && (
              <>
                {preferences.map((pref, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1"
                  >
                    <span>{getPreferenceEmoji(pref)}</span>
                    <span className="capitalize">{pref}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getPreferenceEmoji(preference) {
  const emojiMap = {
    'beach': '🏖️',
    'adventure': '🏔️',
    'food': '🍽️',
    'culture': '🎭',
    'nightlife': '🌃',
    'shopping': '🛍️',
    'nature': '🌿',
    'relaxation': '🧘',
  };
  
  return emojiMap[preference] || '✨';
}
