import { Marker } from 'react-map-gl/mapbox';
import { Lock } from 'lucide-react';

export default function DropMarker({ drop, onClick }) {
  // Color code based on category
  const getColors = () => {
    switch(drop.category) {
      case 'SOCIAL': return 'bg-blue-500 border-blue-700';
      case 'CLUB': return 'bg-purple-500 border-purple-700';
      case 'GAMING': return 'bg-orange-500 border-orange-700';
      default: return 'bg-gray-500 border-gray-700';
    }
  };

  return (
    <Marker 
      longitude={drop.lng} 
      latitude={drop.lat} 
      anchor="bottom"
      onClick={(e) => {
        e.originalEvent.stopPropagation(); // Prevent triggering map clicks
        onClick(drop);
      }}
    >
      <div className={`cursor-pointer rounded-full p-2 border-2 shadow-lg ${getColors()} text-white transition-transform hover:scale-110`}>
        <Lock size={20} />
      </div>
    </Marker>
  );
}
