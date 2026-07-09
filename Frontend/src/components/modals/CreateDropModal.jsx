import { useState } from 'react';
import { X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

export default function CreateDropModal({ isOpen, onClose, userLat, userLng, onSuccess }) {
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('PUBLIC');
  const [category, setCategory] = useState('SOCIAL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axiosClient.post('/drops', {
        content,
        visibility,
        category,
        lat: userLat,
        lng: userLng,
      });
      setContent('');
      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Failed to create drop');
      console.error('Drop creation error:', err.response);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-[#121212] border border-[#262626] rounded-xl p-6 w-[90%] max-w-sm relative animate-scale-in shadow-2xl text-white">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
          <X size={20} />
        </button>
        <div className="text-center mt-4">
          <h2 className="text-xl font-semibold mb-6 text-white text-center">Drop a Whisper</h2>
        </div>
        {error && <p className="text-red-400 bg-red-900/30 p-2 rounded-lg text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit}>
          <textarea
            placeholder="Write your secret..."
            className="w-full bg-[#121212] border border-[#262626] text-white p-4 rounded-xl mb-4 h-28 resize-none focus:outline-none focus:border-[#404040] transition-all placeholder-gray-500 text-sm"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <div className="flex gap-3 mb-6">
            <select 
              value={visibility} 
              onChange={(e) => setVisibility(e.target.value)}
              className="flex-1 bg-[#121212] border border-[#262626] text-white p-3 rounded-lg focus:outline-none focus:border-[#404040] appearance-none text-sm font-semibold"
            >
              <option value="PUBLIC">🌎 Public</option>
              <option value="FRIENDS_ONLY">🔒 Friends Only</option>
            </select>
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 bg-[#121212] border border-[#262626] text-white p-3 rounded-lg focus:outline-none focus:border-[#404040] appearance-none text-sm font-semibold"
            >
              <option value="SOCIAL">💬 Social</option>
              <option value="CLUB">🎉 Club</option>
              <option value="GAMING">🎮 Gaming</option>
            </select>
          </div>
          <p className="text-[12px] text-gray-500 mb-6 text-center font-mono">
            📍 Pinned at {userLat?.toFixed(4)}, {userLng?.toFixed(4)}
          </p>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#0095F6] text-white font-semibold py-3 rounded-lg hover:bg-[#1877F2] transform transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Dropping...' : 'Drop It'}
          </button>
        </form>
      </div>
    </div>
  );
}
