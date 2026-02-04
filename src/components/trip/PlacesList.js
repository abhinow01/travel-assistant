'use client';

import useTripStore from '../../store/tripStore';

/**
 * EnhancedPlacesList Component
 * Displays filtered places with AI rankings and detailed info
 */
export default function EnhancedPlacesList() {
  const { selectPlace, selectedPlace } = useTripStore();
  const filteredPlaces = useTripStore(state => state.getFilteredPlaces());
  
  if (filteredPlaces.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500">
        <p>No places match your filters</p>
      </div>
    );
  }
  
  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-600">
          {filteredPlaces.length} {filteredPlaces.length === 1 ? 'Place' : 'Places'} Found
        </h3>
      </div>
      
      {filteredPlaces.map((place, index) => (
        <PlaceCard 
          key={place.id} 
          place={place} 
          rank={index + 1}
          isSelected={selectedPlace?.id === place.id}
          onClick={() => selectPlace(place)}
        />
      ))}
    </div>
  );
}

function PlaceCard({ place, rank, isSelected, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`
        p-4 rounded-xl cursor-pointer transition-all
        ${isSelected 
          ? 'bg-blue-50 border-2 border-blue-500 shadow-md' 
          : 'bg-white border border-gray-200 hover:border-blue-300 hover:shadow-sm'
        }
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center justify-center w-6 h-6 bg-white text-black text-xs font-bold rounded-full">
              {rank}
            </span>
            <h4 className="font-semibold text-gray-800 line-clamp-1">
              {place.name}
            </h4>
          </div>
          
          {/* Rating */}
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1">
              <span className="text-yellow-500">⭐</span>
              <span className="font-medium">{place.rating || 'N/A'}</span>
            </div>
            {place.totalReviews > 0 && (
              <span className="text-gray-500">
                ({place.totalReviews.toLocaleString()} reviews)
              </span>
            )}
          </div>
        </div>
        
        {/* AI Score Badge */}
        <div className="flex flex-col items-end gap-1">
          <div className="bg-gradient-to-r from-black to-black/80 text-white px-3 py-1 rounded-full text-xs font-bold">
            AI: {place.aiScore}/100
          </div>
          {place.priority && (
            <span className={`
              text-xs px-2 py-0.5 rounded-full
              ${place.priority === 'high' ? 'bg-red-100 text-red-700' : 
                place.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 
                'bg-green-100 text-green-700'}
            `}>
              {place.priority}
            </span>
          )}
        </div>
      </div>
      
      {/* AI Insight */}
      {place.aiReason && (
        <div className="mb-3 p-2 bg-purple-50 border border-purple-200 rounded-lg">
          <p className="text-sm text-purple-900">
            <span className="font-semibold">💡 AI Insight:</span> {place.aiReason}
          </p>
        </div>
      )}
      
      {/* Practical Info Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3">
        {place.distanceFromCenter !== null && (
          <div className="flex items-center gap-1">
            <span className="text-gray-500">📍</span>
            <span className="text-gray-700">{place.distanceFromCenter} km from center</span>
          </div>
        )}
        
        {place.distanceFromAirport !== null && (
          <div className="flex items-center gap-1">
            <span className="text-gray-500">✈️</span>
            <span className="text-gray-700">{place.distanceFromAirport} km from airport</span>
          </div>
        )}
        
        {place.visitDuration && (
          <div className="flex items-center gap-1">
            <span className="text-gray-500">⏱️</span>
            <span className="text-gray-700">{place.visitDuration}</span>
          </div>
        )}
        
        {place.bestTime && (
          <div className="flex items-center gap-1">
            <span className="text-gray-500">🌅</span>
            <span className="text-gray-700">{place.bestTime}</span>
          </div>
        )}
        
        {place.priceLevel > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-gray-500">💰</span>
            <span className="text-gray-700">{'$'.repeat(place.priceLevel)}</span>
          </div>
        )}
        
        {place.openNow !== undefined && (
          <div className="flex items-center gap-1">
            <span className={place.openNow ? 'text-green-500' : 'text-red-500'}>
              {place.openNow ? '🟢' : '🔴'}
            </span>
            <span className="text-gray-700">
              {place.openNow ? 'Open now' : 'Closed'}
            </span>
          </div>
        )}
      </div>
      
      {/* Category Tags */}
      <div className="flex flex-wrap gap-1">
        {place.types?.slice(0, 3).map((type, i) => (
          <span 
            key={i}
            className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
          >
            {type.replace(/_/g, ' ')}
          </span>
        ))}
      </div>
    </div>
  );
}