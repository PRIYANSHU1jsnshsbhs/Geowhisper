import { useState } from 'react';
import { X, Unlock, Lock } from 'lucide-react';
import { calculateDistance } from '../../utils/distance';
import axiosClient from '../../api/axiosClient';

export default function UnlockDropModal({ isOpen, onClose, drop, userLat, userLng }) {
  const [unlockedContent, setUnlockedContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !drop) return null;

  const distance = calculateDistance(userLat, userLng, drop.lat, drop.lng);
  const isWithinRange = distance <= 30;

  const handleUnlock = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.post(`/drops/${drop.id}/unlock`, {
        userLat,
        userLng,
      });
      setUnlockedContent(response.data);
    } catch (err) {
      setError(err.response?.data || 'Failed to unlock drop');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setUnlockedContent(null);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-[#121212] border border-[#262626] rounded-xl p-6 w-[90%] max-w-sm relative animate-scale-in shadow-2xl text-white">
        <button onClick={handleClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
          <X size={20} />
        </button>

        {unlockedContent ? (
          // Unlocked state
          <div className="text-center mt-2">
            <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mx-auto mb-4">
              <Unlock size={32} />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Whisper Unlocked!</h2>
            <span className="inline-block bg-[#262626] text-gray-300 text-xs px-3 py-1 rounded-full mb-6 font-medium">
              {unlockedContent.category}
            </span>
            <div className="bg-black/50 border border-[#262626] p-5 rounded-xl text-left text-gray-200 leading-relaxed min-h-[100px] text-sm">
              {unlockedContent.content}
            </div>
          </div>
        ) : (
          // Locked state
          <div className="text-center mt-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isWithinRange ? 'bg-[#0095F6]/20 text-[#0095F6]' : 'bg-[#262626] text-gray-500'}`}>
              <Lock size={32} />
            </div>
            <h2 className="text-xl font-semibold mb-2">Locked Whisper</h2>
            <span className="inline-block bg-[#262626] text-gray-300 text-xs px-3 py-1 rounded-full mb-6 font-medium">
              {drop.category}
            </span>
            
            <div className={`mb-6 p-4 rounded-xl border ${isWithinRange ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
              <p className="font-semibold text-sm">
                Distance: {distance}m
              </p>
              <p className="text-xs mt-1">
                {isWithinRange ? `✅ You are in range!` : `❌ You need to be within 30m to unlock`}
              </p>
            </div>

            {error && <p className="text-red-400 text-sm mb-4 bg-red-900/30 p-2 rounded-lg">{error}</p>}
            
            <button
              onClick={handleUnlock}
              disabled={!isWithinRange || loading}
              className={`w-full font-semibold py-3 rounded-lg transition-all ${
                isWithinRange 
                  ? 'bg-[#0095F6] text-white hover:bg-[#1877F2] active:scale-[0.98]' 
                  : 'bg-[#262626] text-gray-500 cursor-not-allowed border border-[#404040]'
              }`}
            >
              {loading ? 'Unlocking...' : isWithinRange ? 'Unlock Whisper' : 'Walk Closer to Unlock'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
