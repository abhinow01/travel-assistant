'use client';

import { useEffect, useState } from 'react';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import useTripStore from '../../store/tripStore';

const libraries = ['places'];

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629, // India center
};

/**
 * MapPanel Component
 * Google Maps integration with markers for places
 */
export default function MapPanel() {
  const { destination, places, selectedPlace, selectPlace } = useTripStore();
  const [map, setMap] = useState(null);
  
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || '',
    libraries,
  });
  
  // Center map on destination when it changes
  useEffect(() => {
    if (map && destination) {
      map.panTo({ lat: destination.lat, lng: destination.lng });
      map.setZoom(11);
    }
  }, [map, destination]);
  
  if (loadError) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100">
        <div className="text-center p-6">
          <p className="text-red-600 font-medium mb-2">Map Loading Error</p>
          <p className="text-sm text-gray-600">Please check your Google Maps API key</p>
        </div>
      </div>
    );
  }
  
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100">
        <div className="text-center">
          <div className="animate-pulse-soft text-4xl mb-2">🗺️</div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }
  
  if (!destination) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-50 to-white">
        <div className="text-center p-6">
          <div className="text-6xl mb-4">🌍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Discover Your Destination
          </h3>
          <p className="text-gray-500">
            Start chatting to see the map
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="relative h-full">
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={destination ? { lat: destination.lat, lng: destination.lng } : defaultCenter}
        zoom={destination ? 11 : 4}
        onLoad={setMap}
        options={{
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        }}
      >
        {/* Destination marker */}
        {destination && (
          <Marker
            position={{ lat: destination.lat, lng: destination.lng }}
            icon={{
              url: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTIiIGZpbGw9IiMzYjgyZjYiLz4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iOCIgZmlsbD0id2hpdGUiLz4KPC9zdmc+',
              scaledSize: new window.google.maps.Size(32, 32),
            }}
            title={destination.name}
          />
        )}
        
        {/* Place markers */}
        {places.map((place, index) => (
          <Marker
            key={index}
            position={{ lat: place.lat, lng: place.lng }}
            onClick={() => selectPlace(place)}
            icon={{
              url: selectedPlace?.name === place.name
                ? 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJDOC4xMyAyIDUgNS4xMyA1IDljMCA1LjI1IDcgMTMgNyAxM3M3LTcuNzUgNy0xM2MwLTMuODctMy4xMy03LTctN3ptMCA5LjVjLTEuMzggMC0yLjUtMS4xMi0yLjUtMi41czEuMTItMi41IDIuNS0yLjUgMi41IDEuMTIgMi41IDIuNS0xLjEyIDIuNS0yLjUgMi41eiIgZmlsbD0iI2VmNDQ0NCIvPgo8L3N2Zz4='
                : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJDOC4xMyAyIDUgNS4xMyA1IDljMCA1LjI1IDcgMTMgNyAxM3M3LTcuNzUgNy0xM2MwLTMuODctMy4xMy03LTctN3ptMCA5LjVjLTEuMzggMC0yLjUtMS4xMi0yLjUtMi41czEuMTItMi41IDIuNS0yLjUgMi41IDEuMTIgMi41IDIuNS0xLjEyIDIuNS0yLjUgMi41eiIgZmlsbD0iIzEwYjk4MSIvPgo8L3N2Zz4=',
              scaledSize: new window.google.maps.Size(24, 24),
            }}
            title={place.name}
          />
        ))}
      </GoogleMap>
      
      {/* Destination label */}
      {destination && (
        <div className="absolute top-4 left-4 bg-white rounded-xl shadow-lg px-4 py-3 border border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📍</span>
            <div>
              <h3 className="font-semibold text-gray-800">{destination.name}</h3>
              <p className="text-xs text-gray-500">{destination.country}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
