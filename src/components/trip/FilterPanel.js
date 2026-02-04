'use client';

import useTripStore from '../../store/tripStore';

/**
 * FilterPanel Component
 * Allows users to filter and sort places by various criteria
 */
export default function FilterPanel() {
  const { activeFilters, setFilter, places } = useTripStore();
  
  if (places.length === 0) return null;
  
  return (
    <div className="p-4 bg-white border-b border-gray-200">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-3">
        <FilterPill 
          label="All" 
          count={places.length}
          active={activeFilters.category === 'all'}
          onClick={() => setFilter('category', 'all')}
        />
        <FilterPill 
          label="Attractions" 
          icon="🏛️"
          count={places.filter(p => p.category === 'attractions').length}
          active={activeFilters.category === 'attractions'}
          onClick={() => setFilter('category', 'attractions')}
        />
        <FilterPill 
          label="Food" 
          icon="🍜"
          count={places.filter(p => p.category === 'food').length}
          active={activeFilters.category === 'food'}
          onClick={() => setFilter('category', 'food')}
        />
        <FilterPill 
          label="Activities" 
          icon="🏄"
          count={places.filter(p => p.category === 'activities').length}
          active={activeFilters.category === 'activities'}
          onClick={() => setFilter('category', 'activities')}
        />
      </div>
      
      {/* Sort & Filters Row */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Sort By */}
        <select 
          value={activeFilters.sortBy}
          onChange={(e) => setFilter('sortBy', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="aiScore">🎯 Best Match</option>
          <option value="rating">⭐ Highest Rated</option>
          <option value="distance">📍 Nearest</option>
          <option value="price">💰 Price</option>
        </select>
        
        {/* Price Range */}
        <select 
          value={activeFilters.priceRange}
          onChange={(e) => setFilter('priceRange', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Any Price</option>
          <option value="$">$ Budget</option>
          <option value="$$">$$ Moderate</option>
          <option value="$$$">$$$ Upscale</option>
          <option value="$$$$">$$$$ Luxury</option>
        </select>
        
        {/* Minimum Rating */}
        <select 
          value={activeFilters.rating}
          onChange={(e) => setFilter('rating', Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="0">Any Rating</option>
          <option value="3">3+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>
        
        {/* Distance Filter */}
        <select 
          value={activeFilters.distance}
          onChange={(e) => setFilter('distance', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Any Distance</option>
          <option value="near_airport">✈️ Near Airport</option>
          <option value="near_center">🏙️ City Center</option>
        </select>
      </div>
    </div>
  );
}

function FilterPill({ label, icon, count, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2 rounded-full text-sm font-medium transition-all
        ${active 
          ? 'bg-blue-600 text-white shadow-md' 
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }
      `}
    >
      {icon && <span className="mr-1">{icon}</span>}
      {label}
      {count !== undefined && (
        <span className={`ml-1.5 ${active ? 'opacity-90' : 'opacity-60'}`}>
          ({count})
        </span>
      )}
    </button>
  );
}