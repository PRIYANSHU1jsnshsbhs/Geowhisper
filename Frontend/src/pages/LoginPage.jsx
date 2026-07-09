import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { AuthContext } from '../context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosClient.post('/auth/login', { username, password });
      login(response.data.jwtToken);
      navigate('/map');
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-black text-white px-4 animate-fade-in">
      <div className="w-full max-w-sm flex flex-col items-center">
        
        {/* Main Login Box */}
        <div className="w-full">
          <h1 className="font-logo text-5xl mb-8 text-center mt-8">GeoWhisper</h1>
          
          <form onSubmit={handleLogin} className="flex flex-col space-y-3">
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            
            <input
              type="text"
              placeholder="Phone number, username or email"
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
            
            <div className="flex justify-end pt-1">
              <span className="text-[#0095F6] text-xs font-semibold cursor-pointer">
                Forgot password?
              </span>
            </div>

            <button 
              type="submit" 
              className="w-full bg-[#0095F6] text-white text-sm font-semibold py-2 rounded mt-2 hover:bg-[#1877F2]"
            >
              Log In
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="w-full border-t border-[#262626] mt-10 pt-4 pb-8 text-center fixed bottom-0 left-0 bg-black">
          <p className="text-sm text-[#8e8e8e]">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#0095F6] font-semibold">
              Sign Up.
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
