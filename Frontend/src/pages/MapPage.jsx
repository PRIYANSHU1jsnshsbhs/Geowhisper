import { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import MapView from '../components/map/MapView';
import DropMarker from '../components/map/DropMarker';
import CreateDropModal from '../components/modals/CreateDropModal';
import UnlockDropModal from '../components/modals/UnlockDropModal';
import axiosClient from '../api/axiosClient';
import { Plus, Users } from 'lucide-react';

export default function MapPage() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { lat, lng, error, loading } = useGeolocation();
  
  const [drops, setDrops] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDrop, setSelectedDrop] = useState(null);

  // Fetch nearby drops whenever location changes
  useEffect(() => {
    if (!lat || !lng) return;

    const fetchDrops = async () => {
      try {
        // Simple bounding box (+/- 0.05 degrees is roughly a few km)
        const response = await axiosClient.get('/drops/area', {
          params: {
            minLat: lat - 0.05,
            maxLat: lat + 0.05,
            minLng: lng - 0.05,
            maxLng: lng + 0.05
          }
        });
        setDrops(response.data);
      } catch (err) {
        console.error("Failed to fetch drops", err);
      }
    };

    fetchDrops();
    // Poll every 30 seconds for new drops
    const interval = setInterval(fetchDrops, 30000);
    return () => clearInterval(interval);
  }, [lat, lng]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
        Acquiring GPS signal...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900 text-red-500 p-4 text-center">
        Location Error: {error}. Please ensure location services are enabled.
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Top UI Bar */}
      <div className="absolute top-6 right-6 z-10 flex gap-3 animate-slide-up">
        <button 
          onClick={() => navigate('/friends')}
          className="bg-black/80 backdrop-blur-md text-white px-5 py-2.5 rounded-full shadow-2xl hover:bg-[#121212] transition-all border border-[#262626] flex items-center gap-2 font-semibold active:scale-95 text-sm"
        >
          <Users size={16} />
          <span>Friends</span>
        </button>
        <button 
          onClick={logout}
          className="bg-black/80 backdrop-blur-md text-white px-5 py-2.5 rounded-full shadow-2xl hover:bg-[#121212] transition-all border border-[#262626] font-semibold active:scale-95 text-sm"
        >
          Log Out
        </button>
      </div>

      {/* Floating Action Button (Create Drop) */}
      <button
        onClick={() => setIsCreateOpen(true)}
        className="absolute bottom-10 right-8 z-10 bg-[#0095F6] text-white p-4 rounded-full shadow-lg transition-all hover:scale-105 hover:bg-[#1877F2] active:scale-95 flex items-center justify-center animate-scale-in"
      >
        <Plus size={28} strokeWidth={3} />
      </button>

      {/* Full Screen Map */}
      <MapView lat={lat} lng={lng}>
        {drops.map(drop => (
          <DropMarker 
            key={drop.id} 
            drop={drop} 
            onClick={(d) => setSelectedDrop(d)} 
          />
        ))}
      </MapView>

      {/* Modals */}
      <CreateDropModal 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)}
        userLat={lat}
        userLng={lng}
        onSuccess={() => {
          // Force a small change to lat/lng to re-trigger the fetch useEffect
          // Or just fetch manually here. For simplicity, reloading works.
          window.location.reload();
        }}
      />

      <UnlockDropModal
        isOpen={!!selectedDrop}
        onClose={() => setSelectedDrop(null)}
        drop={selectedDrop}
        userLat={lat}
        userLng={lng}
      />
    </div>
  );
}
