import React, { useState, useEffect } from 'react';
import PetProfileForm from './components/PetProfileForm';
import NutritionCalculator from './components/NutritionCalculator';
import FoodAnalyzer from './components/FoodAnalyzer';
import AIChat from './components/AIChat';
import LoginScreen from './components/LoginScreen';
import AdminDashboard from './components/AdminDashboard';
import { PetProfile, PetSpecies, User } from './types';
import { DEFAULT_PET_PROFILE } from './constants';
import { logLogin } from './services/storageService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analyzer' | 'chat' | 'admin'>('dashboard');
  
  // Auth State
  const [user, setUser] = useState<User>(() => {
    const savedUser = localStorage.getItem('pawrentlyUser');
    return savedUser ? JSON.parse(savedUser) : { username: '', isLoggedIn: false };
  });

  // Load initial pet profile state
  const [petProfile, setPetProfile] = useState<PetProfile>(() => {
    const saved = localStorage.getItem('pawrentlyProfile');
    return saved ? JSON.parse(saved) : DEFAULT_PET_PROFILE;
  });

  useEffect(() => {
    localStorage.setItem('pawrentlyProfile', JSON.stringify(petProfile));
  }, [petProfile]);

  // Handle Login
  const handleLogin = (username: string) => {
    const loggedInUser = { username, isLoggedIn: true, loginTime: new Date().toISOString() };
    
    // Check if this is a new user on this device
    const lastProfileOwner = localStorage.getItem('pawrently_profile_owner');
    
    let currentProfile = petProfile;

    if (lastProfileOwner !== username) {
      // New user detected! Reset profile to fresh state.
      currentProfile = { ...DEFAULT_PET_PROFILE };
      setPetProfile(currentProfile);
      // Update owner
      localStorage.setItem('pawrently_profile_owner', username);
    } else {
      // Returning user, keep loaded profile
      currentProfile = petProfile;
    }

    setUser(loggedInUser);
    localStorage.setItem('pawrentlyUser', JSON.stringify(loggedInUser));
    
    // Log login initial state (likely empty if new user)
    logLogin(username, currentProfile);
  };

  // Handle Logout
  const handleLogout = () => {
    setUser({ username: '', isLoggedIn: false });
    localStorage.removeItem('pawrentlyUser');
    setActiveTab('dashboard'); // Reset tab
  };

  // Handle Profile Save
  const handleProfileSave = (newProfile: PetProfile) => {
    setPetProfile(newProfile);
    // CRITICAL: Sync to DB immediately so the admin table gets the full details
    // This ensures that when a user fills out the form, the "Login/Activity" table updates with the pet info
    if (user.isLoggedIn && user.username) {
      logLogin(user.username, newProfile);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'WhiskerWise',
          text: 'Check out WhiskerWise - The one-stop app for all pet parents! I\'m using it to manage my pet\'s nutrition and health.',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard! You can now paste it to share.');
    }
  };

  // If not logged in, show Login Screen
  if (!user.isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const isAdmin = user.username.toLowerCase() === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-teal-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-3">
              <span className="text-3xl animate-bounce" style={{ animationDuration: '3s' }}>
                  {!petProfile.name ? '🐶🐱' : (petProfile.species === PetSpecies.CAT ? '🐱' : '🐶')}
              </span>
              <div className="hidden sm:flex flex-col">
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-blue-600 leading-tight">
                  WhiskerWise
                </h1>
                <span className="text-[10px] text-teal-600 font-medium -mt-1 tracking-wide">Smart Pet Parenting</span>
              </div>
            </div>
            
            <div className="flex items-center">
              <nav className="flex space-x-1 sm:space-x-2">
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'dashboard' ? 'bg-teal-100 text-teal-700' : 'text-gray-500 hover:text-teal-600'}`}
                >
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('analyzer')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'analyzer' ? 'bg-orange-100 text-orange-700' : 'text-gray-500 hover:text-orange-600'}`}
                >
                  Analyzer
                </button>
                <button 
                  onClick={() => setActiveTab('chat')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'chat' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-indigo-600'}`}
                >
                  AI Vet
                </button>
                {isAdmin && (
                  <button 
                    onClick={() => setActiveTab('admin')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'admin' ? 'bg-gray-800 text-white shadow-md' : 'text-gray-500 hover:text-gray-800'}`}
                  >
                    Admin
                  </button>
                )}
              </nav>

              <div className="h-6 w-px bg-gray-200 mx-2 sm:mx-4"></div>

              <div className="flex items-center space-x-2">
                 <span className="text-sm font-semibold text-gray-600 hidden md:block">Hi, {user.username}</span>
                 <button 
                  onClick={handleShare}
                  className="p-2 rounded-full text-teal-600 hover:bg-teal-50 transition flex items-center justify-center"
                  title="Share App"
                >
                  <span className="text-lg">📤</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="text-xs text-red-500 hover:text-red-700 font-medium px-2"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <PetProfileForm 
                initialProfile={petProfile} 
                onSave={handleProfileSave} 
              />
            </div>
            <div className="lg:col-span-7">
              <NutritionCalculator 
                petProfile={petProfile} 
                onUpdateProfile={handleProfileSave}
                username={user.username}
              />
            </div>
          </div>
        )}

        {activeTab === 'analyzer' && (
          <div className="max-w-4xl mx-auto h-[800px]">
             <FoodAnalyzer 
               petSpecies={petProfile.species} 
               username={user.username} 
               petProfile={petProfile}
             />
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto">
            <AIChat petProfile={petProfile} username={user.username} />
          </div>
        )}

        {activeTab === 'admin' && isAdmin && (
           <div className="max-w-5xl mx-auto">
             <AdminDashboard />
           </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-12 py-8">
         <div className="max-w-7xl mx-auto px-4 text-center text-gray-400 text-sm">
            <p>&copy; {new Date().getFullYear()} WhiskerWise. Powered by Gemini API.</p>
            <p className="mt-2 text-xs">Disclaimer: This app provides general recommendations. Always consult a licensed veterinarian for specific medical advice.</p>
         </div>
      </footer>
    </div>
  );
};

export default App;