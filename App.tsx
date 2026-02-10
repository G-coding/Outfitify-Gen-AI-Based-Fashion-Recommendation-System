import React, { useState, useEffect } from 'react';
import { User, AppState, UserAnalysis } from './types';
import { getCurrentUser, updateUserAnalysis } from './services/db';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import Onboarding from './components/Onboarding';
import ChatInterface from './components/ChatInterface';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LANDING);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Theme Management
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return true; // Default to dark
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Check for existing session on mount
  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
      // If user has no analysis, send them to onboarding
      if (!user.analysis) {
        setAppState(AppState.ONBOARDING);
      } else {
        setAppState(AppState.CHAT);
      }
    }
  }, []);

  const handleTryNow = () => {
    const user = getCurrentUser();
    if (user) {
      setAppState(user.analysis ? AppState.CHAT : AppState.ONBOARDING);
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    // If they already have analysis, go to chat, else onboarding
    setAppState(user.analysis ? AppState.CHAT : AppState.ONBOARDING);
  };

  const handleOnboardingComplete = async (analysis: UserAnalysis, image: string) => {
    if (!currentUser) return;
    
    try {
      // Save analysis to "DB"
      const updatedUser = await updateUserAnalysis(currentUser.id, analysis, image);
      setCurrentUser(updatedUser);
      setAppState(AppState.CHAT);
    } catch (error) {
      console.error("Failed to save profile", error);
      alert("Something went wrong saving your profile.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAppState(AppState.LANDING);
  };

  return (
    <>
      {appState === AppState.LANDING && (
        <LandingPage 
          onTryNow={handleTryNow} 
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
        />
      )}

      {showAuthModal && (
        <AuthModal 
          onSuccess={handleAuthSuccess} 
          onClose={() => setShowAuthModal(false)} 
        />
      )}

      {appState === AppState.ONBOARDING && (
        <Onboarding 
          onComplete={handleOnboardingComplete} 
        />
      )}

      {appState === AppState.CHAT && currentUser && (
        <ChatInterface 
          user={currentUser} 
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
        />
      )}
    </>
  );
};

export default App;