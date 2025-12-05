import React, { useState } from 'react';

interface Props {
  onLogin: (username: string) => void;
}

const LoginScreen: React.FC<Props> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both name and password.');
      return;
    }
    // Simple simulated auth - accept any password for now
    onLogin(username);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-blue-100 px-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full border border-white/50 backdrop-blur-sm">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4 animate-bounce">🐾</div>
          <h1 className="text-3xl font-bold text-teal-800">Welcome to WhiskerWise</h1>
          <p className="text-gray-500 mt-2">The one-stop app for pet parents.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none text-lg"
              placeholder="e.g. John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none text-lg"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg transform active:scale-95"
          >
            Start Parenting Journey
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;