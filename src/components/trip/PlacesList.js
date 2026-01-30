'use client';

import useTripStore from '../../store/tripStore';

/**
 * PlacesList Component
 * Displays nearby places with ratings
 */
export default function PlacesList() {
  const { places, selectedPlace, selectPlace } = useTripStore();
  
  if (places.length === 0) {
    return null;
  }
  
  return (
    <div className="bg-white border-t border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span>🎯</span>
        Places to Visit
      </h3>
      
      <div className="space-y-3">
        {places.map((place, index) => (
          <div
            key={index}
            onClick={() => selectPlace(place)}
            className={`p-4 rounded-xl cursor-pointer transition-all ${
              selectedPlace?.name === place.name
                ? 'bg-blue-50 border-2 border-blue-500 shadow-md'
                : 'bg-gray-50 border border-gray-200 hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h4 className="font-medium text-gray-800 mb-1">
                  {place.name}
                </h4>
                <p className="text-sm text-gray-500 mb-2">
                  {place.address}
                </p>
                
                {place.rating && (
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className="text-sm font-medium text-gray-700">
                      {place.rating}
                    </span>
                  </div>
                )}
              </div>
              
              {selectedPlace?.name === place.name && (
                <div className="text-blue-500">
                  <svg 
                    className="w-5 h-5" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
