import React, { useEffect, useState } from 'react';
import './App.css';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';
import EventCategoryPage from './components/EventCategoryPage';
import EventDetailsPage from './components/EventDetailsPage';
import CreateEventWizard from './components/CreateEventWizard';
import ExplorerPage from './components/ExplorerPage';
import GateCheckInScanner from './components/GateCheckInScanner';

type CurrentView = 'home' | 'login' | 'signup';
type NavSection = 'explore' | 'how-it-works' | 'why-choose-us';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState<CurrentView>('home');
  const [pendingScroll, setPendingScroll] = useState<NavSection | null>(null);
  const hideNavbar = location.pathname.startsWith('/organizer/');

  const handleLogin = () => {
    setView('login');
    navigate('/');
  };
  const handleSignup = () => {
    setView('signup');
    navigate('/');
  };
  const handleGoToCreateEvent = () => {
    navigate('/create-event');
  };
  const handleBackToHome = () => {
    setView('home');
    navigate('/');
  };

  const handleNavigateToSection = (section: NavSection) => {
    if (location.pathname !== '/') {
      setPendingScroll(section);
      setView('home');
      navigate('/');
      return;
    }

    if (view === 'home') {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setPendingScroll(section);
    setView('home');
  };

  const handleNavigateToCategory = (category: string) => {
    navigate(`/explore/${category}`);
  };

  const handleBookEvent = (_eventId: string) => {
    navigate(`/event/${_eventId}`);
  };

  useEffect(() => {
    if (location.pathname !== '/' || view !== 'home' || !pendingScroll) return;

    const section = pendingScroll;
    setPendingScroll(null);
    requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    });
  }, [location.pathname, view, pendingScroll]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      {!hideNavbar && (
        <Navbar
          onNavigateToLogin={handleLogin}
          onNavigateToSignup={handleSignup}
          onNavigateToHome={handleBackToHome}
          onNavigateToSection={handleNavigateToSection}
          variant={location.pathname === '/' && view === 'home' ? 'hero' : view === 'signup' ? 'dark' : 'solid'}
        />
      )}

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <>
                {view === 'home' && (
                  <LandingPage
                    onNavigateToLogin={handleLogin}
                    onNavigateToSignup={handleSignup}
                    onNavigateToCategory={handleNavigateToCategory}
                    onNavigateToCreateEvent={handleGoToCreateEvent}
                  />
                )}

                {view === 'login' && (
                  <AuthPages initialMode="login" onBackToHome={handleBackToHome} />
                )}

                {view === 'signup' && (
                  <AuthPages initialMode="signup" onBackToHome={handleBackToHome} />
                )}
              </>
            }
          />
          <Route
            path="/explore"
            element={<ExplorerPage onBookNow={handleBookEvent} />}
          />
          <Route
            path="/explore/:category"
            element={<EventCategoryPage onBookNow={handleBookEvent} />}
          />
          <Route
            path="/event/:eventId"
            element={<EventDetailsPage />}
          />
          <Route path="/create-event" element={<CreateEventWizard />} />
          <Route
            path="/organizer/gate-checkin"
            element={<GateCheckInScanner />}
          />
          <Route path="/scan" element={<GateCheckInScanner />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;