import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/auth/register', { username, password });
      navigate('/login'); // Redirect to login on success
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-black text-white px-4 animate-fade-in">
      <div className="w-full max-w-sm flex flex-col items-center">
        
        {/* Main Box */}
        <div className="w-full">
          <h1 className="font-logo text-5xl mb-8 text-center mt-8">GeoWhisper</h1>
          <p className="text-center text-[#8e8e8e] font-semibold text-[17px] mb-4 leading-5">
            Sign up to see what your friends are whispering around you.
          </p>
          
          <form onSubmit={handleRegister} className="flex flex-col space-y-3">
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            
            <input
              type="text"
              placeholder="Username"
              className="w-full bg-[#121212] border border-[#262626] text-white text-sm px-3 py-3 rounded focus:outline-none focus:border-[#404040]"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            
            <input
              type="password"
              placeholder="Password"
              className="w-full bg-[#121212] border border-[#262626] text-white text-sm px-3 py-3 rounded focus:outline-none focus:border-[#404040]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button 
              type="submit" 
              className="w-full bg-[#0095F6] text-white text-sm font-semibold py-2 rounded mt-2 hover:bg-[#1877F2]"
            >
              Sign Up
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="w-full border-t border-[#262626] mt-10 pt-4 pb-8 text-center fixed bottom-0 left-0 bg-black">
          <p className="text-sm text-[#8e8e8e]">
            Have an account?{' '}
            <Link to="/login" className="text-[#0095F6] font-semibold">
              Log in.
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
