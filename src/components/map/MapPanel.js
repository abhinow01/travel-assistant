'use client';

import { useEffect, useState , useMemo} from 'react';
import { GoogleMap, Marker, InfoWindow, useLoadScript } from '@react-google-maps/api';import useTripStore from '../../store/tripStore';

const libraries = ['places'];

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

/**
 * Enhanced MapPanel Component
 * - Shows top 5 places with numbered markers
 * - City center and airport markers
 * - Interactive info windows
 * - Responsive to filters
 */
export default function EnhancedMapPanel() {
  const { 
    destination, 
    selectedPlace, 
    selectPlace,
    getTopPlaces
  } = useTripStore();
  
  const [activeInfoWindow, setActiveInfoWindow] = useState(null);
  
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || '',
  });
  
  // Get top 5 places for special markers
  const topPlaces = useMemo(() => getTopPlaces(5), [getTopPlaces]);
  
  // Map center
  const center = useMemo(() => {
    if (destination?.coordinates) {
      return {
        lat: destination.coordinates.lat,
        lng: destination.coordinates.lng,
      };
    }
    return { lat: 0, lng: 0 };
  }, [destination]);
  
  if (loadError) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <p className="text-red-500 font-semibold">Error loading maps</p>
          <p className="text-sm text-gray-600 mt-1">Check your Google Maps API key</p>
        </div>
      </div>
    );
  }
  
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }
  
  if (!destination) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <p className="text-gray-500">No destination selected</p>
      </div>
    );
  }
  
  // Custom marker icon for top 5
  const getMarkerIcon = (place, index) => {
    const isTop5 = index < 5;
    const isSelected = selectedPlace?.id === place.id;
    
    if (isTop5) {
      return {
        path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z',
        fillColor: isSelected ? '#EF4444' : '#3B82F6',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
        scale: isSelected ? 2.5 : 2,
        anchor: { x: 12, y: 22 },
        labelOrigin: { x: 12, y: 10 }
      };
    } else {
      return {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: '#94A3B8',
        fillOpacity: 0.8,
        strokeColor: '#FFFFFF',
        strokeWeight: 1,
        scale: 6
      };
    }
  };
  
  const getMarkerLabel = (place, index) => {
    if (index < 5) {
      return {
        text: `${index + 1}`,
        color: '#FFFFFF',
        fontSize: '14px',
        fontWeight: 'bold'
      };
    }
    return null;
  };

// ADD THESE DEBUG LINES:
console.log('🗺️ MapPanel Debug:');
console.log('- topPlaces:', topPlaces);
console.log('- topPlaces length:', topPlaces?.length);
console.log('- destination:', destination);
  return (
    <div className="relative h-full">
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        zoom={12}
        center={center}
        options={{
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        }}
      >
        {/* City Center */}
        {destination.cityCenter && (
          <Marker
            position={{
              lat: destination.cityCenter.lat,
              lng: destination.cityCenter.lng
            }}
            icon={{
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              `),
              scaledSize: new google.maps.Size(40, 40),
            }}
            title={`City Center: ${destination.cityCenter.name}`}
          />
        )}
        
        {/* Airport */}
        {destination.airport?.lat && destination.airport?.lng && (
          <Marker
            position={{
              lat: destination.airport.lat,
              lng: destination.airport.lng
            }}
            icon={{
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="#8B5CF6">
                  <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                </svg>
              `),
              scaledSize: new google.maps.Size(40, 40),
            }}
            title={`Airport: ${destination.airport.name}`}
          />
        )}
        
        {/* Top Places */}
        {topPlaces.map((place, index) => (
          <Marker
            key={place.id}
            position={{
              lat: place.location.lat,
              lng: place.location.lng
            }}
            icon={getMarkerIcon(place, index)}
            label={getMarkerLabel(place, index)}
            title={place.name}
            onClick={() => {
              selectPlace(place);
              setActiveInfoWindow(place.id);
            }}
          />
        ))}
        
        {/* Info Window */}
        {activeInfoWindow && selectedPlace && (
          <InfoWindow
            position={{
              lat: selectedPlace.location.lat,
              lng: selectedPlace.location.lng
            }}
            onCloseClick={() => {
              setActiveInfoWindow(null);
              selectPlace(null);
            }}
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-bold text-gray-900 mb-1">{selectedPlace.name}</h3>
              
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center">
                  <span className="text-yellow-500">⭐</span>
                  <span className="ml-1 text-sm font-medium">{selectedPlace.rating || 'N/A'}</span>
                </div>
                <div className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                  AI: {selectedPlace.aiScore}/100
                </div>
              </div>
              
              {selectedPlace.aiReason && (
                <p className="text-sm text-gray-700 mb-2">💡 {selectedPlace.aiReason}</p>
              )}
              
              {selectedPlace.distanceFromCenter && (
                <p className="text-xs text-gray-500">
                  📍 {selectedPlace.distanceFromCenter} km from center
                </p>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-lg text-xs">
        <div className="font-semibold mb-2 text-gray-700">Map Legend</div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
            <span className="text-gray-600">Top 5 Places</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
            <span className="text-gray-600">Other Places</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-green-600 text-lg">📍</div>
            <span className="text-gray-600">City Center</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-purple-600 text-lg">✈️</div>
            <span className="text-gray-600">Airport</span>
          </div>
        </div>
      </div>
    </div>
  );
}

