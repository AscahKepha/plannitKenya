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
import RoleBasedDashboard from './components/RoleBasedDashboard';
import MemberDashboard from './components/MemberDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProfilePage from './components/ProfilePage';

type CurrentView = 'home' | 'login' | 'signup';
type NavSection = 'explore' | 'how-it-works' | 'why-choose-us';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState<CurrentView>('home');
  const [pendingScroll, setPendingScroll] = useState<NavSection | null>(null);
  const hideNavbar = location.pathname.startsWith('/organizer/');
  const [showGateScanner, setShowGateScanner] = useState(false);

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
        {showGateScanner ? (
          <GateCheckInScanner onClose={() => setShowGateScanner(false)} />
        ) : (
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
          <Route path="/dashboard" element={<MemberDashboard />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route
            path="/organizer/gate-checkin"
            element={<GateCheckInScanner />}
          />
          <Route path="/scan" element={<GateCheckInScanner />} />
          </Routes>
        )}
      </main>

      {/* Dev-only floating action button to swap into gate scanner view */}
      {typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env.DEV && (
        <button
          onClick={() => setShowGateScanner(true)}
          className="fixed right-4 bottom-6 z-50 inline-flex items-center gap-3 rounded-2xl bg-[#0D5C4D] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0D5C4D]/30 transition-all hover:scale-105"
        >
          🧪 Gate Terminal View
        </button>
      )}
    </div>
  );
}

export default App;