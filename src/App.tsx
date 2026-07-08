import React, { useEffect, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';

type CurrentView = 'home' | 'login' | 'signup';
type NavSection = 'explore' | 'how-it-works' | 'why-choose-us';

function App() {
  const [view, setView] = useState<CurrentView>('home');
  const [pendingScroll, setPendingScroll] = useState<NavSection | null>(null);

  const handleLogin = () => setView('login');
  const handleSignup = () => setView('signup');
  const handleBackToHome = () => setView('home');

  const handleNavigateToSection = (section: NavSection) => {
    if (view === 'home') {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setPendingScroll(section);
    setView('home');
  };

  useEffect(() => {
    if (view !== 'home' || !pendingScroll) return;

    const section = pendingScroll;
    setPendingScroll(null);
    requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    });
  }, [view, pendingScroll]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      <Navbar
        onNavigateToLogin={handleLogin}
        onNavigateToSignup={handleSignup}
        onNavigateToHome={handleBackToHome}
        onNavigateToSection={handleNavigateToSection}
        variant={view === 'home' ? 'hero' : view === 'signup' ? 'dark' : 'solid'}
      />

      {/* 2. Main Content Frame: Swaps dynamically based on view state */}
      <main className="flex-1">
        {view === 'home' && (
          <LandingPage 
            onNavigateToLogin={handleLogin} 
            onNavigateToSignup={handleSignup} 
          />
        )}

        {view === 'login' && (
          <AuthPages initialMode="login" onBackToHome={handleBackToHome} />
        )}

        {view === 'signup' && (
          <AuthPages initialMode="signup" onBackToHome={handleBackToHome} />
        )}
      </main>
    </div>
  );
}

export default App;