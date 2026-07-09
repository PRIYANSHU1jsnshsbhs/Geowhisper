import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Check, ArrowLeft, Users, Clock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { AuthContext } from '../context/AuthContext';

export default function FriendsPage() {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('friends'); // friends | search | pending
  const [message, setMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);

  // Fetch current user, friends, and pending requests on mount
  useEffect(() => {
    fetchCurrentUser();
    fetchFriends();
    fetchPending();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const res = await axiosClient.get('/users/me');
      setCurrentUserId(res.data.id);
    } catch (err) {
      console.error('Failed to fetch current user');
    }
  };

  const fetchFriends = async () => {
    try {
      const res = await axiosClient.get('/friends/list');
      setFriends(res.data);
    } catch (err) {
      console.error('Failed to fetch friends');
    }
  };

  const fetchPending = async () => {
    try {
      const res = await axiosClient.get('/friends/pending');
      setPendingRequests(res.data);
    } catch (err) {
      console.error('Failed to fetch pending requests');
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await axiosClient.get(`/users/search?q=${searchQuery}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error('Search failed');
    }
  };

  const sendFriendRequest = async (receiverId) => {
    try {
      await axiosClient.post(`/friends/request/${receiverId}`);
      setMessage('Friend request sent!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to send request');
    }
  };

  const acceptRequest = async (friendshipId) => {
    try {
      await axiosClient.put(`/friends/accept/${friendshipId}`);
      setMessage('Friend request accepted!');
      fetchFriends();
      fetchPending();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to accept request');
    }
  };

  const getFriendId = (friendship) => {
    return friendship.requesterId === currentUserId
      ? friendship.receiverId
      : friendship.requesterId;
  };

  const getFriendUsername = (friendship) => {
    return friendship.requesterId === currentUserId
      ? friendship.receiverUsername
      : friendship.requesterUsername;
  };

  return (
    <div className="min-h-screen bg-black text-white animate-fade-in">
      {/* Header */}
      <div className="bg-black px-4 py-4 flex items-center justify-between sticky top-0 z-10 border-b border-[#262626]">
        <button
          onClick={() => navigate('/map')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold tracking-wide">Friends</h1>
        <div className="w-6"></div> {/* Spacer for alignment */}
      </div>

      {/* Toast Message */}
      {message && (
        <div className="mx-4 mt-2 bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm font-medium text-center animate-slide-up backdrop-blur-md">
          {message}
        </div>
      )}

      {/* Tab Bar */}
      <div className="flex border-b border-[#262626] mt-2 bg-black">
        {[
          { key: 'friends', label: 'Friends', icon: Users },
          { key: 'search', label: 'Discover', icon: Search },
          { key: 'pending', label: 'Requests', icon: Clock },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-1 py-3 flex items-center justify-center gap-2 text-[14px] font-semibold transition-all relative ${
              activeTab === key
                ? 'text-white'
                : 'text-[#8e8e8e] hover:text-gray-300'
            }`}
          >
            {label}
            {key === 'pending' && pendingRequests.length > 0 && (
              <span className="bg-[#ef4444] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center absolute top-2 right-4">
                {pendingRequests.length}
              </span>
            )}
            {activeTab === key && (
              <div className="absolute bottom-0 left-0 w-full h-[1px] bg-white"></div>
            )}
          </button>
        ))}
      </div>

      <div className="p-4 max-w-lg mx-auto pb-20">
        {/* MY FRIENDS TAB */}
        {activeTab === 'friends' && (
          <div className="animate-fade-in">
            {friends.length === 0 ? (
              <div className="text-center mt-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#121212] flex items-center justify-center text-gray-700">
                  <Users size={32} />
                </div>
                <p className="text-gray-500 text-sm">
                  No friends yet. Discover people to get started.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {friends.map((f, i) => (
                  <li key={f.id} className="flex items-center gap-3 animate-slide-up bg-black p-3 rounded-xl border border-[#262626]" style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="w-12 h-12 rounded-full bg-[#262626] flex items-center justify-center font-bold text-lg text-white">
                      {getFriendUsername(f)?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white text-[14px]">{getFriendUsername(f)}</p>
                      <p className="text-[12px] text-gray-500 font-medium mt-0.5">Friends</p>
                    </div>
                    <button className="bg-[#efefef] text-black px-4 py-[6px] rounded-lg text-[13px] font-semibold hover:bg-gray-300 transition-colors">
                      Following
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* SEARCH TAB */}
        {activeTab === 'search' && (
          <div className="animate-fade-in mt-4">
            <div className="relative mb-6">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full bg-[#121212] border border-[#262626] rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#404040] transition-all text-[14px]"
              />
            </div>

            {searchResults.length === 0 ? (
              <p className="text-gray-500 text-center mt-12 text-sm">
                {searchQuery ? 'No users found.' : 'Search for friends to add.'}
              </p>
            ) : (
              <ul className="space-y-4">
                {searchResults.map((user, i) => (
                  <li key={user.id} className="flex items-center justify-between animate-slide-up bg-black p-3 rounded-xl border border-[#262626]" style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#262626] flex items-center justify-center font-bold text-lg text-white">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-[14px]">{user.username}</span>
                    </div>
                    <button
                      onClick={() => sendFriendRequest(user.id)}
                      className="bg-[#0095F6] text-white px-5 py-[8px] rounded-lg text-[13px] font-semibold hover:bg-[#1877F2] transition-colors"
                    >
                      Follow
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* PENDING REQUESTS TAB */}
        {activeTab === 'pending' && (
          <div className="animate-fade-in mt-4">
            {pendingRequests.length === 0 ? (
              <div className="text-center mt-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#121212] flex items-center justify-center text-gray-700">
                  <Clock size={32} />
                </div>
                <p className="text-gray-500 text-sm">
                  No pending requests right now.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {pendingRequests.map((req, i) => (
                  <li key={req.id} className="flex items-center justify-between animate-slide-up bg-black p-3 rounded-xl border border-[#262626]" style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#262626] flex items-center justify-center font-bold text-lg text-white">
                         {(req.requesterUsername || req.requesterId).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-[14px]">{req.requesterUsername || req.requesterId}</p>
                        <p className="text-[12px] text-gray-500 font-medium mt-0.5">Requested to follow you</p>
                      </div>
                    </div>
                    <button
                      onClick={() => acceptRequest(req.id)}
                      className="bg-[#0095F6] text-white px-5 py-[8px] rounded-lg text-[13px] font-semibold hover:bg-[#1877F2] transition-colors"
                    >
                      Confirm
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
