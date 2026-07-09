import Map from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

export default function MapView({ lat, lng, children }) {
  return (
    <Map
      initialViewState={{
        longitude: lng,
        latitude: lat,
        zoom: 16 // Zoomed in close enough to walk
      }}
      style={{ width: '100vw', height: '100vh' }}
      mapStyle="mapbox://styles/mapbox/dark-v11" // Dark mode map
      mapboxAccessToken={MAPBOX_TOKEN}
    >
      {children}
    </Map>
  );
}
